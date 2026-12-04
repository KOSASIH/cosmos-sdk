"""
INFINITY NET v2.0 ULTIMATE by KOSASIH
Powered by Cosmos SDK + QuantumNet-Core + AI + PQC Simulation
DISCLAIMER: SIMULASI DEVNET - Bukan Mainnet, Bukan PQC Asli, Bukan Nasihat Keuangan
"""

from lib.cosmos_integration import (  # noqa: F401
    AIOracleModule,
    CosmosSDK,
    CosmosSDKIntegration,
    DISCLAIMER,
    GovernanceModule,
    IBCBridgeModule,
    InfinityNetProject,
    InfinityTokenModule,
    NFTModule,
    QuantumSecurityModule,
    StakingModule,
    run_v2_simulation,
)
import json

if __name__ == "__main__":
    print(json.dumps(run_v2_simulation(), indent=2))
