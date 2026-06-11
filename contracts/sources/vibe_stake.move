/// VibeStake — a minimal SUI staking primitive.
/// Locks a Coin<SUI> balance into an owned stake object with a timestamp.
/// Rewards accrual (12% APY) is computed off-chain in this demo, but the
/// locked principal and lock time are recorded on-chain here.
module vibe::vibe_stake {
    use sui::object::{Self, UID};
    use sui::balance::{Self, Balance};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::transfer;
    use sui::clock::{Self, Clock};
    use sui::tx_context::{Self, TxContext};
    use sui::event;

    /// Owned stake position.
    public struct VibeStake has key, store {
        id: UID,
        owner: address,
        locked: Balance<SUI>,
        staked_at_ms: u64,
    }

    public struct Staked has copy, drop { owner: address, amount: u64 }
    public struct Unstaked has copy, drop { owner: address, amount: u64 }

    /// Lock `payment` into a new stake position owned by the caller.
    public entry fun stake(payment: Coin<SUI>, clock: &Clock, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        let amount = coin::value(&payment);
        let stake = VibeStake {
            id: object::new(ctx),
            owner: sender,
            locked: coin::into_balance(payment),
            staked_at_ms: clock::timestamp_ms(clock),
        };
        event::emit(Staked { owner: sender, amount });
        transfer::public_transfer(stake, sender);
    }

    /// Add more SUI to an existing position.
    public entry fun add(stake: &mut VibeStake, payment: Coin<SUI>) {
        balance::join(&mut stake.locked, coin::into_balance(payment));
    }

    /// Withdraw the full principal and destroy the position.
    public entry fun unstake(stake: VibeStake, ctx: &mut TxContext) {
        let VibeStake { id, owner, locked, staked_at_ms: _ } = stake;
        let amount = balance::value(&locked);
        let coin = coin::from_balance(locked, ctx);
        event::emit(Unstaked { owner, amount });
        transfer::public_transfer(coin, owner);
        object::delete(id);
    }

    public fun amount(s: &VibeStake): u64 { balance::value(&s.locked) }
    public fun staked_at(s: &VibeStake): u64 { s.staked_at_ms }
}
