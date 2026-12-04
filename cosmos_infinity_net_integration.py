"""
INFINITY NET v1.0 by KOSASIH - Powered by Cosmos SDK + QuantumNet-Core
DISCLAIMER: SIMULASI DEVNET - Bukan Mainnet, Bukan PQC Asli

Entry point root cosmos_infinity_net_integration.py yang mere-export seluruh implementasi
dari lib/cosmos_integration.py agar dapat dijalankan langsung maupun diimpor sebagai modul.
"""

from lib.cosmos_integration import (  # noqa: F401
    AIOracleModule,
    CosmosSDK,
    CosmosSDKIntegration,
    DISCLAIMER,
    InfinityNetProject,
    InfinityTokenModule,
    QuantumSecurityModule,
    run_full_simulation,
)
import json

if __name__ == "__main__":
    report = run_full_simulation()
    print(json.dumps(report, indent=2))
