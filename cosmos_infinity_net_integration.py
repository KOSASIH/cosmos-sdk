"""
INFINITY CHAIN by KOSASIH - Layer-1 Quantum-Resistant (Simulasi)
Chain ID: infinity-chain-1 | Token Native: INFC
"""

from lib.cosmos_integration import (  # noqa: F401
    AIModule,
    BankModule,
    CHAIN_ID,
    CosmosSDK,
    CosmosSDKIntegration,
    DISCLAIMER,
    EvidenceModule,
    GovModule,
    IBCModule,
    InfinityNetProject,
    MAX_SUPPLY,
    NATIVE_TOKEN,
    NFTModule,
    QuantumModule,
    StakingModule,
    run_infinity_chain_simulation,
)
import json

if __name__ == "__main__":
    print(json.dumps(run_infinity_chain_simulation(), indent=2))
