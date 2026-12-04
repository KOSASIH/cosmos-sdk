// Package app defines the INFINITY CHAIN Layer-1 Cosmos SDK Application (Simulasi Reference).
// Chain ID: infinity-chain-1 | Native Token: INFC | Consensus: CometBFT + PQC Simulation
// DISCLAIMER: SIMULASI DEVNET INFINITY CHAIN - Bukan Mainnet, Bukan PQC Asli
package app

import (
	"io"

	"cosmossdk.io/log"
	storetypes "cosmossdk.io/store/types"
	"github.com/cosmos/cosmos-sdk/baseapp"
	"github.com/cosmos/cosmos-sdk/types/module"
	"github.com/cosmos/cosmos-sdk/x/auth"
	"github.com/cosmos/cosmos-sdk/x/bank"
	"github.com/cosmos/cosmos-sdk/x/evidence"
	"github.com/cosmos/cosmos-sdk/x/gov"
	"github.com/cosmos/cosmos-sdk/x/staking"
	ibc "github.com/cosmos/ibc-go/v8/modules/core"

	xai "github.com/kosasih/infinity-chain/x/ai"
	xnft "github.com/kosasih/infinity-chain/x/nft"
	xquantum "github.com/kosasih/infinity-chain/x/quantum"
)

const (
	AppName    = "InfinityChainApp"
	ChainID    = "infinity-chain-1"
	BondDenom  = "INFC"
	MaxSupply  = 1_000_000_000
	BlockTimeS = 3
)

// InfinityChainApp integrates 8 Layer-1 modules on top of Cosmos SDK BaseApp.
type InfinityChainApp struct {
	*baseapp.BaseApp

	AccountKeeper  auth.AccountKeeper
	BankKeeper     bank.Keeper     // x/bank: INFC transfer, faucet mint, burn
	StakingKeeper  staking.Keeper  // x/staking: 5 PQC validators, 15% APY, 14d unbonding
	GovKeeper      gov.Keeper      // x/gov: 1000 INFC deposit, 40% quorum, Yes/No/Abstain/Veto
	EvidenceKeeper evidence.Keeper // x/evidence: offline slashing -> JAILED
	IBCKeeper      ibc.Keeper      // x/ibc: Cosmos Hub, Osmosis, INFINITY NET
	QuantumKeeper  xquantum.Keeper // x/quantum: SHA3-512 digest & PQC Shield simulation
	AIKeeper       xai.Keeper      // x/ai: fee prediction, TPS forecast, anomaly 0-100
	NFTKeeper      xnft.Keeper     // x/nft: Mint, gallery, transfer

	ModuleManager *module.Manager
}

// NewInfinityChainApp initializes the Layer-1 state machine with all 8 modules.
func NewInfinityChainApp(logger log.Logger, traceStore io.Writer) *InfinityChainApp {
	bApp := baseapp.NewBaseApp(AppName, logger, nil, nil)
	bApp.SetVersion("v1.0.0-infinity-chain-1")

	keys := storetypes.NewKVStoreKeys(
		"acc", "bank", "staking", "gov", "evidence", "ibc", "quantum", "ai", "nft",
	)

	app := &InfinityChainApp{BaseApp: bApp}
	app.QuantumKeeper = xquantum.NewKeeper(keys["quantum"], "SHA3-512-SIM")
	app.AIKeeper = xai.NewKeeper(keys["ai"])
	app.NFTKeeper = xnft.NewKeeper(keys["nft"])

	app.ModuleManager = module.NewManager(
		bank.NewAppModule(app.BankKeeper),
		staking.NewAppModule(app.StakingKeeper),
		gov.NewAppModule(app.GovKeeper),
		evidence.NewAppModule(app.EvidenceKeeper),
		ibc.NewAppModule(&app.IBCKeeper),
		xquantum.NewAppModule(app.QuantumKeeper),
		xai.NewAppModule(app.AIKeeper),
		xnft.NewAppModule(app.NFTKeeper),
	)

	app.SetBeginBlocker(app.ModuleManager.BeginBlock)
	app.SetEndBlocker(app.ModuleManager.EndBlock)
	return app
}
