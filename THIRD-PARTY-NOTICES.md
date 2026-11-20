# Third-Party Notices

SkillHub is licensed under the Apache License, Version 2.0 (see `LICENSE` and
`LICENSES/Apache-2.0.txt`). This file records the third-party open source
components that require attribution or license-compliance material.

Scope: the Java backend (`server/`) dependencies named in intake/approval
license findings, plus frontend packaging notes. The full transitive
inventory can be regenerated at any time (see
[Regenerating this list](#regenerating-this-list)).

## Distribution model

- `server/skillhub-app/target/skillhub-app-0.1.0.jar` is a Spring Boot
  executable jar. Dependencies are kept as **separate nested jars** under
  `BOOT-INF/lib/` — they are not shaded, relocated, or merged into SkillHub
  classes. `server/Dockerfile:30` copies this jar into the runtime image as
  `app.jar`.
- `<scope>test</scope>` dependencies are **not** packaged into that jar and
  are therefore not distributed. Verified against the built artifact:
  `BOOT-INF/lib/` contains `hibernate-core-6.4.4.Final.jar` and
  `jakarta.persistence-api-3.1.0.jar`, and contains no `h2-*.jar` or
  `junit-jupiter-*.jar`.

## Summary

| Component | Version | License | Scope (Maven) | Distributed in app jar | Upstream |
|---|---|---|---|---|---|
| hibernate-core | 6.4.4.Final | LGPL-2.1-or-later | compile (direct) | yes (`BOOT-INF/lib`) | https://github.com/hibernate/hibernate-orm |
| jakarta.persistence-api | 3.1.0 | EPL-2.0 OR EDL-1.0 | compile (direct) | yes (`BOOT-INF/lib`) | https://github.com/jakartaee/persistence |
| h2 | 2.2.224 | MPL-2.0 OR EPL-1.0 | test | no | https://github.com/h2database/h2database |
| junit-jupiter | 5.10.2 | EPL-2.0 | test | no | https://github.com/junit-team/junit5 |

Versions are inherited from `spring-boot-starter-parent` 3.2.3
(`server/pom.xml:10-11`): the module POMs declare no `<version>` for these
artifacts, and the parent BOM manages `hibernate.version=6.4.4.Final`,
`jakarta-persistence.version=3.1.0`, `h2.version=2.2.224`,
`junit-jupiter.version=5.10.2`. The values above were confirmed against the
built jar (`BOOT-INF/lib/`), not copied from the scan report.

## hibernate-core 6.4.4.Final — LGPL-2.1-or-later

GNU Lesser General Public License, version 2.1 or later, as declared by the
upstream artifact POM.

- **Use**: unmodified upstream binary obtained from Maven Central. It is
  consumed as a separate, replaceable jar (Spring Boot nested jar under
  `BOOT-INF/lib`), not statically linked into SkillHub code, and not
  shaded/relocated. The project applies no patches to it.
- **LGPL compliance**: (1) upstream copyright and license notices are
  retained in the jar; (2) the LGPL-2.1 text is available at the URL below;
  (3) the separate-jar packaging keeps the library replaceable, satisfying
  the relinking requirement of LGPL-2.1 §6; (4) on redistribution of the
  container image, the corresponding source of hibernate-core 6.4.4.Final is
  available from the upstream tag or the Maven Central sources artifact.
- **Full LGPL-2.1 text**:
  https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html
- **Corresponding source**:
  - https://github.com/hibernate/hibernate-orm/tree/6.4.4
  - https://repo1.maven.org/maven2/org/hibernate/orm/hibernate-core/6.4.4.Final/hibernate-core-6.4.4.Final-sources.jar

## jakarta.persistence-api 3.1.0 — EPL-2.0 OR EDL-1.0

Dual-licensed; either license may be used. Distributed in `BOOT-INF/lib`.

- Eclipse Public License 2.0: https://www.eclipse.org/legal/epl-2.0/
- Eclipse Distribution License 1.0 (BSD-3-Clause):
  https://www.eclipse.org/org/documents/edl-v10.php
- Upstream: https://github.com/jakartaee/persistence

## h2 2.2.224 — MPL-2.0 OR EPL-1.0 (test scope, not distributed)

Test-scope only (`server/skillhub-app/pom.xml:101-105`), used for the
in-memory test datasource (`server/skillhub-app/src/test/resources/application-test.yml:7`).
Not packaged into the application jar, so no distribution obligation applies.

- Mozilla Public License 2.0: https://www.mozilla.org/en-US/MPL/2.0/
- Eclipse Public License 1.0: https://opensource.org/licenses/eclipse-1.0.php
- Upstream: https://github.com/h2database/h2database

## junit-jupiter 5.10.2 — EPL-2.0 (test scope, not distributed)

Test-scope only (`server/skillhub-domain/pom.xml:47-51`, also pulled in by
`spring-boot-starter-test`). Not packaged into the application jar.

- Eclipse Public License 2.0: https://www.eclipse.org/legal/epl-v20.html
- Upstream: https://github.com/junit-team/junit5

## Frontend packages (`web/`)

JavaScript dependencies are npm packages resolved from the default npm
registry and pinned by `web/pnpm-lock.yaml`. Development-only tooling
(eslint, openapi-typescript, etc.) is not included in the production bundle
built by `web/Dockerfile`. No OS/distribution packages (RPM/DEB such as
`nodejs-brace-expansion` or `nodejs-js-yaml`) are used by this project.

## Regenerating this list

1. Runtime/compile Java dependencies (what lands in the application jar):
   `cd server && ./mvnw -q dependency:tree -Dscope=runtime`
2. Test-only Java dependencies (h2, junit-jupiter):
   `cd server && ./mvnw -q dependency:tree -Dscope=test`
3. Confirm what is actually packaged:
   `unzip -l server/skillhub-app/target/*.jar | grep BOOT-INF/lib/`
4. Third-party license report for Java (Maven license plugin):
   `cd server && ./mvnw license:third-party-report`
   Or read each artifact's POM `<licenses>` block
   (`./mvnw dependency:list` gives groupId:artifactId:version coordinates).
5. Frontend packages: `cd web && pnpm licenses list` (or `pnpm why <package>`);
   the pinned version set is in `web/pnpm-lock.yaml`.
6. Keep this file in sync when the Spring Boot parent version (which governs
   hibernate-core / jakarta.persistence-api / h2 / junit-jupiter versions) or
   the frontend lockfile changes.

## Reporting

Issues and questions: https://github.com/iflytek/skillhub/issues
