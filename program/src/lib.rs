use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

#[program]
pub mod pay_per_pr {
    use super::*;

    pub fn initialize_bounty(ctx: Context<InitializeBounty>, id: u64, amount: u64, oracle: Option<Pubkey>) -> Result<()> {
        let bounty = &mut ctx.accounts.bounty;
        bounty.id = id;
        bounty.maintainer = ctx.accounts.maintainer.key();
        bounty.oracle = oracle;
        bounty.developer = None;
        bounty.amount = amount;
        bounty.state = BountyState::Open;
        bounty.pr_url = String::from("");
        bounty.bump = ctx.bumps.bounty;

        let cpi_accounts = Transfer {
            from: ctx.accounts.maintainer_token_account.to_account_info(),
            to: ctx.accounts.escrow_token_account.to_account_info(),
            authority: ctx.accounts.maintainer.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        token::transfer(cpi_ctx, amount)?;

        Ok(())
    }

    pub fn claim_bounty(ctx: Context<ClaimBounty>, _id: u64, pr_url: String) -> Result<()> {
        let bounty = &mut ctx.accounts.bounty;
        require!(bounty.state == BountyState::Open, ErrorCode::InvalidState);
        bounty.state = BountyState::Claimed;
        bounty.developer = Some(ctx.accounts.developer.key());
        bounty.pr_url = pr_url;
        Ok(())
    }

    pub fn release_funds(ctx: Context<ReleaseFunds>, _id: u64) -> Result<()> {
        let bounty = &mut ctx.accounts.bounty;
        require!(bounty.state == BountyState::Claimed, ErrorCode::InvalidState);
        
        let is_maintainer = bounty.maintainer == ctx.accounts.authority.key();
        let is_oracle = bounty.oracle.is_some() && bounty.oracle.unwrap() == ctx.accounts.authority.key();
        require!(is_maintainer || is_oracle, ErrorCode::Unauthorized);
        
        bounty.state = BountyState::Completed;

        let bump = bounty.bump;
        let id_bytes = bounty.id.to_le_bytes();
        let maintainer_key = bounty.maintainer.key();
        let seeds = &[
            b"bounty".as_ref(),
            maintainer_key.as_ref(),
            id_bytes.as_ref(),
            &[bump],
        ];
        let signer = &[&seeds[..]];

        let cpi_accounts = Transfer {
            from: ctx.accounts.escrow_token_account.to_account_info(),
            to: ctx.accounts.developer_token_account.to_account_info(),
            authority: bounty.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
        token::transfer(cpi_ctx, bounty.amount)?;

        Ok(())
    }

    pub fn cancel_bounty(ctx: Context<CancelBounty>, _id: u64) -> Result<()> {
        let bounty = &mut ctx.accounts.bounty;
        require!(
            bounty.state == BountyState::Open || bounty.state == BountyState::Claimed,
            ErrorCode::InvalidState
        );
        require!(bounty.maintainer == ctx.accounts.maintainer.key(), ErrorCode::Unauthorized);
        
        bounty.state = BountyState::Cancelled;

        let bump = bounty.bump;
        let id_bytes = bounty.id.to_le_bytes();
        let maintainer_key = bounty.maintainer.key();
        let seeds = &[
            b"bounty".as_ref(),
            maintainer_key.as_ref(),
            id_bytes.as_ref(),
            &[bump],
        ];
        let signer = &[&seeds[..]];

        let cpi_accounts = Transfer {
            from: ctx.accounts.escrow_token_account.to_account_info(),
            to: ctx.accounts.maintainer_token_account.to_account_info(),
            authority: bounty.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
        token::transfer(cpi_ctx, bounty.amount)?;

        Ok(())
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum BountyState {
    Open,
    Claimed,
    Completed,
    Cancelled,
}

#[account]
pub struct Bounty {
    pub id: u64,
    pub maintainer: Pubkey,
    pub oracle: Option<Pubkey>,
    pub developer: Option<Pubkey>,
    pub amount: u64,
    pub state: BountyState,
    pub pr_url: String,
    pub bump: u8,
}

impl Bounty {
    pub const BASE_LEN: usize = 8 // discriminator
        + 8 // id
        + 32 // maintainer
        + 33 // oracle
        + 33 // developer (1 for option, 32 for pubkey)
        + 8 // amount
        + 1 // state
        + 4 // pr_url string length prefix
        + 1; // bump
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct InitializeBounty<'info> {
    #[account(mut)]
    pub maintainer: Signer<'info>,

    #[account(
        init,
        payer = maintainer,
        space = Bounty::BASE_LEN,
        seeds = [b"bounty", maintainer.key().as_ref(), id.to_le_bytes().as_ref()],
        bump
    )]
    pub bounty: Account<'info, Bounty>,

    pub mint: Account<'info, Mint>,

    #[account(
        mut,
        constraint = maintainer_token_account.mint == mint.key(),
        constraint = maintainer_token_account.owner == maintainer.key()
    )]
    pub maintainer_token_account: Account<'info, TokenAccount>,

    #[account(
        init,
        payer = maintainer,
        token::mint = mint,
        token::authority = bounty,
        seeds = [b"escrow", bounty.key().as_ref()],
        bump
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
#[instruction(id: u64, pr_url: String)]
pub struct ClaimBounty<'info> {
    #[account(mut)]
    pub developer: Signer<'info>,

    #[account(
        mut,
        realloc = Bounty::BASE_LEN + pr_url.len(),
        realloc::payer = developer,
        realloc::zero = false,
        seeds = [b"bounty", bounty.maintainer.as_ref(), id.to_le_bytes().as_ref()],
        bump = bounty.bump
    )]
    pub bounty: Account<'info, Bounty>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct ReleaseFunds<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(
        mut,
        seeds = [b"bounty", bounty.maintainer.as_ref(), id.to_le_bytes().as_ref()],
        bump = bounty.bump
    )]
    pub bounty: Account<'info, Bounty>,

    #[account(
        mut,
        seeds = [b"escrow", bounty.key().as_ref()],
        bump
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    /// CHECK: We don't verify developer token account ownership strictly here to allow releasing to any account they specified (or we could enforce it)
    #[account(mut)]
    pub developer_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct CancelBounty<'info> {
    #[account(mut)]
    pub maintainer: Signer<'info>,

    #[account(
        mut,
        seeds = [b"bounty", maintainer.key().as_ref(), id.to_le_bytes().as_ref()],
        bump = bounty.bump
    )]
    pub bounty: Account<'info, Bounty>,

    #[account(
        mut,
        seeds = [b"escrow", bounty.key().as_ref()],
        bump
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub maintainer_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[error_code]
pub enum ErrorCode {
    #[msg("The bounty is not in the correct state for this operation.")]
    InvalidState,
    #[msg("You are not authorized to perform this operation.")]
    Unauthorized,
}
