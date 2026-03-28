# Node 20 Unification Strategy

## Step 1: Getting Buy-In (The "Why Do I Care?" Phase)
To move 12 different service owners, we must pivot from "technical debt" to **Business Value** and **Risk Mitigation**.

* **Security & Compliance:** Node 14 and 16 are End-of-Life (EOL). They no longer receive security patches. This is a non-negotiable compliance risk.
* **Performance Gains:** Node 20’s V8 engine and the new **Ada parser** offer significant memory management improvements and faster execution.
* **Native Features:** Support for native `.env` loading and `fetch` allows teams to delete bloated dependencies like `dotenv` or `node-fetch`.
* **The Cost of Inaction:** Maintaining multiple Node versions in one monorepo slows down CI/CD runners and makes shared library maintenance a nightmare.

---

## Step 2: CI/CD & Infrastructure Prep
Before touching application code, the "factory" must support the new version.

1.  **Package Manager Alignment:** Ensure `npm` (9+), `yarn`, or `pnpm` versions are compatible with Node 20.
2.  **The Pipeline Matrix:** Use a matrix to validate that shared internal packages don't break consumers still on older versions.
    ```yaml
    strategy:
      matrix:
        node-version: [14.x, 20.x] # Validates backward and forward compatibility
    ```
3.  **Golden Images:** Update Docker base images to Node 20 (Alpine/Debian) so teams have a tested, "blessed" environment to pull from.

---

## Step 3: The Migration Approach (The Code)
Instead of manual trial and error, use an automated audit to find blockers.

### 1. The Automated Audit
Identify which packages explicitly block a Node 20 upgrade due to engine constraints.

> **Action:** Run the following command in each service directory:
> ```bash
> npx npm-check-updates --enginesNode
> ```
> This filters for dependencies that are incompatible with the Node 20 engine and suggests the minimum version needed to bridge the gap.

### 2. Isolate Upgrades
* **Build Tools:** Update Webpack (5+), Vite, or Rollup first.
* **Test Runners:** Move to Jest 29+ or Vitest.
* **Address OpenSSL 3.0:** Node 17+ uses OpenSSL 3.0. You will likely hit `ERR_OSSL_EVP_UNSUPPORTED`.
    * **Pro Tip:** Do **not** use the `--openssl-legacy-provider` hack. Force the upgrade of the underlying library (usually `react-scripts` or an old `webpack` version) to ensure long-term stability.

---

## Step 4: Sequencing & Risk Management
Never migrate all 12 services at once. Use a phased "Rollout Playbook."

### Phase 1: The Pilot (Low Risk)
Pick the lowest-risk service (e.g., an internal admin tool).
* Migrate it, deploy it, and let it "bake" in production for one week.
* Monitor for `unhandledRejections`, as Node 20 handles these more strictly than Node 14.

### Phase 2: The Migration Playbook
Document exactly what broke in Phase 1 in a central **Notion/Confluence** page.
* Link all 12 repos and assign a "Service Lead" for each.
* List specific version jumps required for shared internal libraries.

### Phase 3: The Rollout & Canary
Hand the Playbook to the remaining 11 owners. Use **Canary Deployments** to mitigate risk:
* Route **5%** of traffic to the Node 20 containers.
* Monitor CPU, memory, and error rates in **Datadog/New Relic**.
* **Rollback instantly** if error rates spike >1% or memory usage climbs unexpectedly.