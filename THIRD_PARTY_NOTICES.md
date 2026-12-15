# Third-party notices

Application code is proposed for release under MIT (owner confirmation required before publication). The bundled Unicode Character Database is separate and distributed under Unicode License V3. See [`data/upstream/LICENSE-UNICODE.txt`](data/upstream/LICENSE-UNICODE.txt), also included in the publishable root.

| Data | Version / local provenance | SHA-256 |
| --- | --- | --- |
| UnicodeData.txt | Unicode 16.0.0, locally installed TeX Live Unicode data distribution | `ff58e5823bd095166564a006e47d111130813dcf8bf234ef79fa51a870edb48f` |
| PropList.txt | 16.0.0 (version in header), locally installed TeX Live Unicode data distribution | `53d614508e2a0b2305a8aa21cd60d993de9326cdf65993660dfcce4503548583` |

Canonical sources: <https://www.unicode.org/Public/16.0.0/ucd/>; licence: <https://www.unicode.org/license.txt>. The installed source bytes were pinned and checked during the build; independent download from Unicode.org was unavailable in the execution environment. Reconcile them against official release bytes before production publication. The generated module is a compact derivative, not the complete Unicode Character Database.

Runtime assets contain no third-party JavaScript libraries, web fonts or telemetry. The SFW reference documents are copied verbatim from the supplied skill bundle as owner project materials; their publication/redistribution must be confirmed by the owner. Optional browser tooling and hosted CI scanners/actions are not bundled or loaded by the website. Their versions/provenance are recorded in `requirements-browser.txt`, `.github/actions.lock.json` and `scripts/ci-gitleaks.sh`.
