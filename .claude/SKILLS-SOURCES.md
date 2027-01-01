# Third-party skills in `.claude/skills`

Copied on 24 Dec 2026 at the commits below. Not auto-updated: to update, read the new version first, then copy it.

Changes from the originals: `impeccable/scripts` removed (it downloads a binary) and a note added in its SKILL.md; `ui-ux-pro-max` without tests, `validate_data.py` and two catalogue files it needs; `evals` folders removed.

Added 29 Dec 2026: `seo-audit`, `seo-geo`, `seo-drift`. `seo-geo` and `seo-drift` have an "In this repo" note at the top of SKILL.md. `seo-drift/scripts/google_auth.py` is our small stand-in: the original also handles Google logins and API keys, which we don't need. The PageSpeed script and the self-installing launcher were left out.

| Skill | Source | Commit | Licence |
|---|---|---|---|
| impeccable | pbakaus/impeccable `plugin/skills/impeccable` | `a6ee310ec2cd` | Apache-2.0 |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill `.claude/skills/ui-ux-pro-max` | `96cb39333488` | MIT |
| emil-design-eng | emilkowalski/skills `skills/emil-design-eng` | `82d613b20ae1` | MIT |
| mobile-native | emilkowalski/skills `skills/mobile-native` | `82d613b20ae1` | MIT |
| fix-layout-shift | emilkowalski/skills `skills/fix-layout-shift` | `82d613b20ae1` | MIT |
| break-ui | emilkowalski/skills `skills/break-ui` | `82d613b20ae1` | MIT |
| mobile-android-design | wshobson/agents `plugins/ui-design/skills/mobile-android-design` | `dcc9d9131f70` | MIT |
| postgresql-table-design | wshobson/agents `plugins/database-design/skills/postgresql-table-design` | `dcc9d9131f70` | MIT |
| supabase-rls-policies | github/awesome-copilot `skills/supabase-rls-policies` | `72b50b3a8e37` | MIT |
| react-best-practices | vercel-labs/agent-skills `skills/react-best-practices` | `18e8440f8e9e` | MIT (stated in SKILL.md) |
| systematic-debugging | obra/superpowers `skills/systematic-debugging` | `522986dabe61` | MIT |
| writing-plans | obra/superpowers `skills/writing-plans` | `522986dabe61` | MIT |
| verification-before-completion | obra/superpowers `skills/verification-before-completion` | `522986dabe61` | MIT |
| api-and-interface-design | addyosmani/agent-skills `skills/api-and-interface-design` | `702dac3bb228` | MIT |
| security-and-hardening | addyosmani/agent-skills `skills/security-and-hardening` | `702dac3bb228` | MIT |
| performance-optimization | addyosmani/agent-skills `skills/performance-optimization` | `702dac3bb228` | MIT |
| shipping-and-launch | addyosmani/agent-skills `skills/shipping-and-launch` | `702dac3bb228` | MIT |
| code-review-and-quality | addyosmani/agent-skills `skills/code-review-and-quality` | `702dac3bb228` | MIT |
| seo-technical | AgriciDaniel/claude-seo `skills/seo-technical` | `f599db7b1f4d` | MIT |
| seo-content | AgriciDaniel/claude-seo `skills/seo-content` | `f599db7b1f4d` | MIT |
| seo-schema | AgriciDaniel/claude-seo `skills/seo-schema` | `f599db7b1f4d` | MIT |
| seo-programmatic | AgriciDaniel/claude-seo `skills/seo-programmatic` | `f599db7b1f4d` | MIT |
| ai-seo | coreyhaines31/marketingskills `skills/ai-seo` | `52e78c716af7` | MIT |
| aso | coreyhaines31/marketingskills `skills/aso` | `52e78c716af7` | MIT |
| paywalls | coreyhaines31/marketingskills `skills/paywalls` | `52e78c716af7` | MIT |
| onboarding | coreyhaines31/marketingskills `skills/onboarding` | `52e78c716af7` | MIT |
| cro | coreyhaines31/marketingskills `skills/cro` | `52e78c716af7` | MIT |
| copywriting | coreyhaines31/marketingskills `skills/copywriting` | `52e78c716af7` | MIT |
| churn-prevention | coreyhaines31/marketingskills `skills/churn-prevention` | `52e78c716af7` | MIT |
| seo-audit | coreyhaines31/marketingskills `skills/seo-audit` | `47035bbd89c1` | MIT |
| seo-geo | AgriciDaniel/claude-seo `skills/seo-geo` | `63e1a5905c70` | MIT |
| seo-drift | AgriciDaniel/claude-seo `skills/seo-drift` + 9 files from `scripts` | `63e1a5905c70` | MIT |
| humanizer | blader/humanizer `skills/humanizer` | `772ddef05eac` | MIT |

Licence texts: `.claude/skill-licenses/`.
