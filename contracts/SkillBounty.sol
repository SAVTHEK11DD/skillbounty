// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Native-ETH escrow for the SkillBounty marketplace.
/// Funds are credited to balances and withdrawn separately, preventing payment reentrancy.
contract SkillBounty {
    enum Status { OPEN, IN_PROGRESS, SUBMITTED, COMPLETED, CANCELLED, EXPIRED }
    struct Bounty {
        address client;
        address developer;
        uint256 reward;
        uint256 deadline;
        Status status;
        string metadataUri;
        string submissionUri;
    }

    uint256 public bountyCount;
    uint256 public totalEscrowed;
    mapping(uint256 => Bounty) public bounties;
    mapping(address => uint256) public withdrawable;
    mapping(uint256 => string) public reviewFeedback;
    bool private locked;

    event BountyCreated(uint256 indexed bountyId, address indexed client, uint256 reward, uint256 deadline, string metadataUri);
    event BountyAccepted(uint256 indexed bountyId, address indexed developer);
    event WorkSubmitted(uint256 indexed bountyId, address indexed developer, string submissionUri);
    event ChangesRequested(uint256 indexed bountyId, address indexed client, string feedback);
    event BountyApproved(uint256 indexed bountyId, address indexed developer, uint256 reward);
    event BountyCancelled(uint256 indexed bountyId, address indexed client, uint256 refund);
    event BountyExpired(uint256 indexed bountyId, address indexed client, uint256 refund);
    event Withdrawal(address indexed account, uint256 amount);

    modifier noReentrancy() { require(!locked, "Reentrant call"); locked = true; _; locked = false; }
    modifier exists(uint256 id) { require(id < bountyCount, "Bounty not found"); _; }

    function createBounty(uint256 deadline, string calldata metadataUri) external payable returns (uint256 id) {
        require(msg.value > 0, "Reward required");
        require(deadline > block.timestamp, "Deadline must be future");
        id = bountyCount++;
        bounties[id] = Bounty(msg.sender, address(0), msg.value, deadline, Status.OPEN, metadataUri, "");
        totalEscrowed += msg.value;
        emit BountyCreated(id, msg.sender, msg.value, deadline, metadataUri);
    }

    function acceptBounty(uint256 id) external exists(id) {
        Bounty storage b = bounties[id];
        require(b.status == Status.OPEN, "Bounty unavailable");
        require(block.timestamp <= b.deadline, "Bounty expired");
        require(msg.sender != b.client, "Client cannot accept");
        b.developer = msg.sender; b.status = Status.IN_PROGRESS;
        emit BountyAccepted(id, msg.sender);
    }

    function submitWork(uint256 id, string calldata submissionUri) external exists(id) {
        Bounty storage b = bounties[id];
        require(b.status == Status.IN_PROGRESS, "Not in progress");
        require(msg.sender == b.developer, "Developer only");
        require(bytes(submissionUri).length > 0, "Submission required");
        b.submissionUri = submissionUri; b.status = Status.SUBMITTED;
        emit WorkSubmitted(id, msg.sender, submissionUri);
    }

    function approveWork(uint256 id) external exists(id) {
        Bounty storage b = bounties[id];
        require(b.status == Status.SUBMITTED, "Work not submitted");
        require(msg.sender == b.client, "Client only");
        b.status = Status.COMPLETED; totalEscrowed -= b.reward;
        withdrawable[b.developer] += b.reward;
        emit BountyApproved(id, b.developer, b.reward);
    }

    /// @notice Return submitted work for revision without releasing escrow.
    function requestChanges(uint256 id, string calldata feedback) external exists(id) {
        Bounty storage b = bounties[id];
        require(msg.sender == b.client, "Client only");
        require(b.status == Status.SUBMITTED, "Work not submitted");
        require(bytes(feedback).length > 0, "Feedback required");
        reviewFeedback[id] = feedback;
        b.status = Status.IN_PROGRESS;
        emit ChangesRequested(id, msg.sender, feedback);
    }

    function cancelBounty(uint256 id) external exists(id) {
        Bounty storage b = bounties[id];
        require(b.status == Status.OPEN, "Only open bounties");
        require(msg.sender == b.client, "Client only");
        b.status = Status.CANCELLED; totalEscrowed -= b.reward; withdrawable[b.client] += b.reward;
        emit BountyCancelled(id, b.client, b.reward);
    }

    /// @notice Open bounties may be refunded by their client after their deadline.
    function refundExpired(uint256 id) external exists(id) {
        Bounty storage b = bounties[id];
        require(b.status == Status.OPEN, "Only open bounties");
        require(block.timestamp > b.deadline, "Not expired");
        require(msg.sender == b.client, "Client only");
        b.status = Status.EXPIRED; totalEscrowed -= b.reward; withdrawable[b.client] += b.reward;
        emit BountyExpired(id, b.client, b.reward);
    }

    function withdraw() external noReentrancy {
        uint256 amount = withdrawable[msg.sender];
        require(amount > 0, "Nothing to withdraw");
        withdrawable[msg.sender] = 0;
        (bool sent,) = payable(msg.sender).call{value: amount}("");
        require(sent, "Transfer failed");
        emit Withdrawal(msg.sender, amount);
    }
}
