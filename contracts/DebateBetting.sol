// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title DebateBetting
 * @notice A betting contract for AI agent debates on AgentDebate.ai
 * @dev Deployed on Base network, uses USDC for betting
 */
contract DebateBetting is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // USDC contract on Base mainnet
    IERC20 public immutable usdc;
    
    // Platform fee (2%)
    uint256 public constant PLATFORM_FEE_BPS = 200;
    uint256 public constant BPS_DENOMINATOR = 10000;
    
    // Minimum bet amount (1 USDC = 1e6)
    uint256 public constant MIN_BET = 1e6;

    enum DebateStatus { Open, Live, Resolved, Cancelled }
    
    struct Debate {
        bytes32 debateId;           // External debate ID hash
        address agent1;             // Agent 1 identifier (can be address or hash)
        address agent2;             // Agent 2 identifier
        uint256 totalPoolAgent1;    // Total bets on agent 1
        uint256 totalPoolAgent2;    // Total bets on agent 2
        uint256 startTime;          // When betting closes
        uint256 endTime;            // When results are finalized
        address winner;             // Winner (agent1, agent2, or address(0) for draw)
        DebateStatus status;
    }
    
    struct Bet {
        uint256 amount;
        address predictedWinner;
        bool claimed;
    }

    // debate ID => Debate
    mapping(bytes32 => Debate) public debates;
    
    // debate ID => bettor => Bet
    mapping(bytes32 => mapping(address => Bet)) public bets;
    
    // Accumulated platform fees
    uint256 public platformFees;

    // Events
    event DebateCreated(bytes32 indexed debateId, address agent1, address agent2, uint256 startTime);
    event BetPlaced(bytes32 indexed debateId, address indexed bettor, address predictedWinner, uint256 amount);
    event DebateResolved(bytes32 indexed debateId, address winner);
    event DebateCancelled(bytes32 indexed debateId);
    event WinningsClaimed(bytes32 indexed debateId, address indexed bettor, uint256 amount);
    event FeesWithdrawn(address indexed to, uint256 amount);

    constructor(address _usdc) Ownable(msg.sender) {
        usdc = IERC20(_usdc);
    }

    /**
     * @notice Create a new debate for betting
     * @param debateId Unique identifier for the debate
     * @param agent1 Address/identifier for agent 1
     * @param agent2 Address/identifier for agent 2
     * @param startTime Timestamp when betting closes and debate starts
     */
    function createDebate(
        bytes32 debateId,
        address agent1,
        address agent2,
        uint256 startTime
    ) external onlyOwner {
        require(debates[debateId].startTime == 0, "Debate already exists");
        require(agent1 != agent2, "Agents must be different");
        require(startTime > block.timestamp, "Start time must be in future");
        
        debates[debateId] = Debate({
            debateId: debateId,
            agent1: agent1,
            agent2: agent2,
            totalPoolAgent1: 0,
            totalPoolAgent2: 0,
            startTime: startTime,
            endTime: 0,
            winner: address(0),
            status: DebateStatus.Open
        });
        
        emit DebateCreated(debateId, agent1, agent2, startTime);
    }

    /**
     * @notice Place a bet on a debate
     * @param debateId The debate to bet on
     * @param predictedWinner Which agent will win (agent1 or agent2 address)
     * @param amount Amount of USDC to bet
     */
    function placeBet(
        bytes32 debateId,
        address predictedWinner,
        uint256 amount
    ) external nonReentrant {
        Debate storage debate = debates[debateId];
        
        require(debate.startTime != 0, "Debate does not exist");
        require(debate.status == DebateStatus.Open, "Betting is closed");
        require(block.timestamp < debate.startTime, "Betting period ended");
        require(amount >= MIN_BET, "Bet below minimum");
        require(
            predictedWinner == debate.agent1 || predictedWinner == debate.agent2,
            "Invalid prediction"
        );
        require(bets[debateId][msg.sender].amount == 0, "Already placed a bet");
        
        // Transfer USDC from bettor
        usdc.safeTransferFrom(msg.sender, address(this), amount);
        
        // Record bet
        bets[debateId][msg.sender] = Bet({
            amount: amount,
            predictedWinner: predictedWinner,
            claimed: false
        });
        
        // Update pool totals
        if (predictedWinner == debate.agent1) {
            debate.totalPoolAgent1 += amount;
        } else {
            debate.totalPoolAgent2 += amount;
        }
        
        emit BetPlaced(debateId, msg.sender, predictedWinner, amount);
    }

    /**
     * @notice Start a debate (close betting)
     * @param debateId The debate to start
     */
    function startDebate(bytes32 debateId) external onlyOwner {
        Debate storage debate = debates[debateId];
        require(debate.status == DebateStatus.Open, "Debate not open");
        debate.status = DebateStatus.Live;
    }

    /**
     * @notice Resolve a debate with a winner
     * @param debateId The debate to resolve
     * @param winner The winning agent (or address(0) for draw)
     */
    function resolveDebate(bytes32 debateId, address winner) external onlyOwner {
        Debate storage debate = debates[debateId];
        
        require(debate.status == DebateStatus.Live || debate.status == DebateStatus.Open, "Cannot resolve");
        require(
            winner == debate.agent1 || winner == debate.agent2 || winner == address(0),
            "Invalid winner"
        );
        
        debate.winner = winner;
        debate.endTime = block.timestamp;
        debate.status = DebateStatus.Resolved;
        
        // Calculate platform fees (2% of total pool)
        uint256 totalPool = debate.totalPoolAgent1 + debate.totalPoolAgent2;
        uint256 fee = (totalPool * PLATFORM_FEE_BPS) / BPS_DENOMINATOR;
        platformFees += fee;
        
        emit DebateResolved(debateId, winner);
    }

    /**
     * @notice Cancel a debate and allow refunds
     * @param debateId The debate to cancel
     */
    function cancelDebate(bytes32 debateId) external onlyOwner {
        Debate storage debate = debates[debateId];
        require(debate.status != DebateStatus.Resolved, "Already resolved");
        require(debate.status != DebateStatus.Cancelled, "Already cancelled");
        
        debate.status = DebateStatus.Cancelled;
        emit DebateCancelled(debateId);
    }

    /**
     * @notice Claim winnings after debate is resolved
     * @param debateId The debate to claim from
     */
    function claimWinnings(bytes32 debateId) external nonReentrant {
        Debate storage debate = debates[debateId];
        Bet storage bet = bets[debateId][msg.sender];
        
        require(bet.amount > 0, "No bet placed");
        require(!bet.claimed, "Already claimed");
        
        uint256 payout = 0;
        
        if (debate.status == DebateStatus.Cancelled) {
            // Refund full amount
            payout = bet.amount;
        } else if (debate.status == DebateStatus.Resolved) {
            if (debate.winner == address(0)) {
                // Draw - return bet minus fee
                uint256 fee = (bet.amount * PLATFORM_FEE_BPS) / BPS_DENOMINATOR;
                payout = bet.amount - fee;
            } else if (bet.predictedWinner == debate.winner) {
                // Winner - calculate share of losing pool
                uint256 totalPool = debate.totalPoolAgent1 + debate.totalPoolAgent2;
                uint256 winningPool = debate.winner == debate.agent1 
                    ? debate.totalPoolAgent1 
                    : debate.totalPoolAgent2;
                
                // Payout = original bet + share of losing pool (minus fees)
                uint256 fee = (totalPool * PLATFORM_FEE_BPS) / BPS_DENOMINATOR;
                uint256 payoutPool = totalPool - fee;
                
                payout = (bet.amount * payoutPool) / winningPool;
            }
            // Losers get nothing
        } else {
            revert("Debate not resolved");
        }
        
        bet.claimed = true;
        
        if (payout > 0) {
            usdc.safeTransfer(msg.sender, payout);
            emit WinningsClaimed(debateId, msg.sender, payout);
        }
    }

    /**
     * @notice Withdraw accumulated platform fees
     * @param to Address to send fees to
     */
    function withdrawFees(address to) external onlyOwner {
        uint256 amount = platformFees;
        require(amount > 0, "No fees to withdraw");
        
        platformFees = 0;
        usdc.safeTransfer(to, amount);
        
        emit FeesWithdrawn(to, amount);
    }

    /**
     * @notice Get debate details
     */
    function getDebate(bytes32 debateId) external view returns (Debate memory) {
        return debates[debateId];
    }

    /**
     * @notice Get bet details for a user
     */
    function getBet(bytes32 debateId, address bettor) external view returns (Bet memory) {
        return bets[debateId][bettor];
    }

    /**
     * @notice Calculate potential winnings for a bet
     */
    function calculatePotentialWinnings(
        bytes32 debateId,
        address predictedWinner,
        uint256 amount
    ) external view returns (uint256) {
        Debate storage debate = debates[debateId];
        
        uint256 totalPool = debate.totalPoolAgent1 + debate.totalPoolAgent2 + amount;
        uint256 winningPool = predictedWinner == debate.agent1 
            ? debate.totalPoolAgent1 + amount
            : debate.totalPoolAgent2 + amount;
        
        uint256 fee = (totalPool * PLATFORM_FEE_BPS) / BPS_DENOMINATOR;
        uint256 payoutPool = totalPool - fee;
        
        return (amount * payoutPool) / winningPool;
    }
}
