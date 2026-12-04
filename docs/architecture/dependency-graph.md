# Backend dependency graph

Module import graph for `backend/src/`. **Do not edit by hand** — regenerate with:

```bash
cd backend && npm run graph:deps
```

## How to view

1. **Recommended:** open [`dependency-graph.html`](./dependency-graph.html) in your browser (always renders correctly).
2. Markdown preview (`Ctrl+Shift+V`) on this file — requires a Mermaid-capable preview extension.
3. [Mermaid Live Editor](https://mermaid.live) — paste the diagram below.

```mermaid
flowchart LR

subgraph sg_0["src"]
n1["app.module.ts"]
subgraph sg_2["database"]
n3["database.module.ts"]
n4["prisma.service.ts"]
end
subgraph sg_5["modules"]
subgraph sg_6["auth"]
n7["auth.module.ts"]
subgraph U["application"]
subgraph V["use-cases"]
W["login.use-case.ts"]
X["register.use-case.ts"]
n24["login.use-case.spec.ts"]
end
end
subgraph Y["infrastructure"]
Z["jwt.strategy.ts"]
end
subgraph sg_10["presentation"]
n11["auth.controller.ts"]
subgraph sg_14["dto"]
n15["login.dto.ts"]
n16["register.dto.ts"]
end
end
subgraph sg_12["guards"]
n13["jwt-auth.guard.ts"]
end
end
subgraph sg_8["users"]
n9["users.module.ts"]
subgraph A["application"]
subgraph B["use-cases"]
C["create-user.use-case.ts"]
N["find-user-by-id.use-case.ts"]
n2E["create-user.use-case.spec.ts"]
end
end
subgraph D["domain"]
subgraph E["entities"]
F["user.entity.ts"]
end
subgraph G["repositories"]
H["user.repository.ts"]
end
end
subgraph O["infrastructure"]
P["prisma-user.repository.ts"]
n2F["in-memory-user.repository.ts"]
end
subgraph Q["presentation"]
R["users.controller.ts"]
subgraph S["dto"]
T["user-response.dto.ts"]
n17["create-user.dto.ts"]
end
end
end
subgraph sg_1A["health"]
n1B["health.module.ts"]
n1C["health.controller.ts"]
n1D["health.service.ts"]
end
subgraph sg_1E["posts"]
n1F["posts.module.ts"]
subgraph sg_1G["application"]
subgraph sg_1H["use-cases"]
n1I["create-post.use-case.ts"]
n1O["delete-post.use-case.ts"]
n1P["find-post-by-id.use-case.ts"]
n1Q["find-posts-by-user.use-case.ts"]
n1S["update-post.use-case.ts"]
n25["create-post.use-case.spec.ts"]
n26["delete-post.use-case.spec.ts"]
n27["find-post-by-id.use-case.spec.ts"]
n28["find-posts-by-user.use-case.spec.ts"]
n29["update-post.use-case.spec.ts"]
end
end
subgraph sg_1J["domain"]
subgraph sg_1K["entities"]
n1L["post.entity.ts"]
n2A["post-target.entity.ts"]
end
subgraph sg_1M["repositories"]
n1N["post.repository.ts"]
n2B["post-target.repository.ts"]
end
end
subgraph sg_1T["infrastructure"]
n1U["prisma-post.repository.ts"]
n2C["in-memory-post.repository.ts"]
n2D["prisma-post-target.repository.ts"]
end
subgraph sg_1V["presentation"]
n1W["posts.controller.ts"]
subgraph sg_1X["dto"]
n1Y["create-post.dto.ts"]
n1Z["get-posts-query.dto.ts"]
n20["update-post.dto.ts"]
end
end
end
end
subgraph I["common"]
subgraph J["interfaces"]
K["use-case.interface.ts"]
end
subgraph L["types"]
M["result.ts"]
n1R["pagination.types.ts"]
end
subgraph sg_18["decorators"]
n19["current-user.decorator.ts"]
end
subgraph sg_21["filters"]
n22["http-exception.filter.ts"]
end
end
n23["main.ts"]
end
n1-->n3
n1-->n7
n1-->n1B
n1-->n1F
n1-->n9
n3-->n4
n7-->n9
n7-->W
n7-->X
n7-->Z
n7-->n11
n9-->C
n9-->N
n9-->H
n9-->P
n9-->R
C-->F
C-->H
C-->K
C-->M
H-->F
N-->F
N-->H
N-->K
N-->M
P-->F
P-->H
P-->n4
R-->N
R-->T
W-->H
W-->K
W-->M
X-->C
X-->K
X-->M
Z-->H
n11-->T
n11-->W
n11-->X
n11-->n13
n11-->n15
n11-->n16
n11-->n19
n16-->n17
n1B-->n1C
n1B-->n1D
n1C-->n1D
n1F-->n7
n1F-->n1I
n1F-->n1O
n1F-->n1P
n1F-->n1Q
n1F-->n1S
n1F-->n1N
n1F-->n1U
n1F-->n1W
n1I-->n1L
n1I-->n1N
n1I-->K
n1I-->M
n1N-->n1L
n1O-->n1N
n1O-->K
n1O-->M
n1P-->n1N
n1P-->n1Q
n1P-->K
n1P-->M
n1Q-->n1L
n1Q-->n1N
n1Q-->K
n1Q-->n1R
n1Q-->M
n1S-->n1L
n1S-->n1N
n1S-->K
n1S-->M
n1U-->n1L
n1U-->n1N
n1U-->n1R
n1U-->n4
n1W-->n19
n1W-->n13
n1W-->n1I
n1W-->n1O
n1W-->n1P
n1W-->n1Q
n1W-->n1S
n1W-->n1Y
n1W-->n1Z
n1W-->n20
n23-->n1
n23-->n22
n24-->F
n24-->H
n24-->W
n25-->n1L
n25-->n1N
n25-->n1I
n26-->n1L
n26-->n1N
n26-->n1O
n27-->n1L
n27-->n1N
n27-->n1P
n28-->n1L
n28-->n1N
n28-->n1Q
n29-->n1L
n29-->n1N
n29-->n1S
n2B-->n2A
n2C-->n1L
n2C-->n1N
n2C-->n1R
n2D-->n2A
n2D-->n2B
n2D-->n4
n2E-->F
n2E-->H
n2E-->C
n2F-->F
n2F-->H
```
