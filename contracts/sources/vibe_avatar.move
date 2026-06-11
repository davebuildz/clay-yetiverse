/// VibeAvatar — an on-chain, evolving Yeti avatar object.
/// The avatar's `stage` is derived from a composite vibe score that the
/// frontend computes from staking, clicker CLAY, and commit count.
module vibe::vibe_avatar {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::event;

    /// Owned avatar object.
    public struct VibeAvatar has key, store {
        id: UID,
        owner: address,
        vibe_score: u64,
        stage: u8, // 0 = basic, 1 = evolved, 2 = master
    }

    public struct AvatarMinted has copy, drop {
        avatar: address,
        owner: address,
    }

    public struct AvatarEvolved has copy, drop {
        avatar: address,
        vibe_score: u64,
        stage: u8,
    }

    const STAGE_EVOLVED_AT: u64 = 150;
    const STAGE_MASTER_AT: u64 = 500;

    fun stage_for(score: u64): u8 {
        if (score >= STAGE_MASTER_AT) { 2 }
        else if (score >= STAGE_EVOLVED_AT) { 1 }
        else { 0 }
    }

    /// Mint a fresh avatar for the caller.
    public entry fun mint(ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        let avatar = VibeAvatar {
            id: object::new(ctx),
            owner: sender,
            vibe_score: 0,
            stage: 0,
        };
        event::emit(AvatarMinted {
            avatar: object::uid_to_address(&avatar.id),
            owner: sender,
        });
        transfer::public_transfer(avatar, sender);
    }

    /// Sync the avatar's vibe score; recomputes and stores the new stage.
    public entry fun sync_score(avatar: &mut VibeAvatar, new_score: u64) {
        avatar.vibe_score = new_score;
        avatar.stage = stage_for(new_score);
        event::emit(AvatarEvolved {
            avatar: object::uid_to_address(&avatar.id),
            vibe_score: new_score,
            stage: avatar.stage,
        });
    }

    public fun vibe_score(a: &VibeAvatar): u64 { a.vibe_score }
    public fun stage(a: &VibeAvatar): u8 { a.stage }
}
