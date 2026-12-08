"""
Rule-based network analysis for a list of connections (source -> target).
Pure Python: no extra packages needed.
"""

MAX_CONNECTIONS = 2000
MAX_NAME_LENGTH = 40


def _clean(name: str) -> str:
    return str(name).strip().lstrip("@").lower()


def _components(nodes, adjacency):
    seen, groups = set(), []

    for start in sorted(nodes):
        if start in seen:
            continue

        stack, group = [start], []
        seen.add(start)

        while stack:
            node = stack.pop()
            group.append(node)

            for nxt in adjacency[node]:
                if nxt not in seen:
                    seen.add(nxt)
                    stack.append(nxt)

        groups.append(sorted(group))

    groups.sort(key=lambda g: (-len(g), g[0]))
    return groups


def analyze_network(connections):
    """connections: list of (source, target) strings."""

    directed = set()
    self_loops = 0
    duplicates = 0

    for source, target in connections:
        a, b = _clean(source), _clean(target)

        if a == b:
            self_loops += 1
            continue

        if (a, b) in directed:
            duplicates += 1
            continue

        directed.add((a, b))

    if not directed:
        raise ValueError("No valid connections found (self-connections are ignored).")

    adjacency = {}
    for a, b in directed:
        adjacency.setdefault(a, set()).add(b)
        adjacency.setdefault(b, set()).add(a)

    nodes = set(adjacency)
    pairs = {tuple(sorted(edge)) for edge in directed}
    mutual_pairs = {p for p in pairs if (p[0], p[1]) in directed and (p[1], p[0]) in directed}

    n, e = len(nodes), len(pairs)
    degree = {node: len(adjacency[node]) for node in nodes}
    groups = _components(nodes, adjacency)

    density = (2 * e) / (n * (n - 1)) if n > 1 else 0.0
    avg_degree = (2 * e) / n

    # ---------------- suspicious patterns (rules) ----------------
    patterns = []

    for group in groups:
        size = len(group)
        members = set(group)
        group_pairs = [p for p in pairs if p[0] in members]
        group_density = (2 * len(group_pairs)) / (size * (size - 1)) if size > 1 else 0.0

        if size >= 4 and group_density >= 0.8:
            patterns.append({
                "type": "Tight-knit group",
                "severity": "High" if size >= 6 else "Medium",
                "accounts": group,
                "detail": (
                    f"{size} accounts are almost all connected to each other "
                    f"(density {group_density:.2f}). This can mean a coordinated group."
                ),
            })

        group_mutual = [p for p in group_pairs if p in mutual_pairs]

        if size >= 4 and group_pairs and len(group_mutual) / len(group_pairs) >= 0.8:
            patterns.append({
                "type": "Mutual follow ring",
                "severity": "Medium",
                "accounts": group,
                "detail": (
                    f"{len(group_mutual)} of {len(group_pairs)} connections in this group "
                    "are two-way, which is typical of follow-for-follow rings."
                ),
            })

    for node in sorted(nodes, key=lambda x: (-degree[x], x)):
        neighbours = adjacency[node]

        if degree[node] < 5:
            break

        leaves = [x for x in neighbours if degree[x] == 1]

        if len(leaves) / len(neighbours) >= 0.8:
            patterns.append({
                "type": "Hub with single-link accounts",
                "severity": "High" if degree[node] >= 10 else "Medium",
                "accounts": [node] + sorted(leaves),
                "detail": (
                    f"{node} has {degree[node]} connections and {len(leaves)} of them "
                    "connect to nobody else. This looks like a follower-farm pattern."
                ),
            })

    severities = {p["severity"] for p in patterns}
    risk = "High" if "High" in severities else "Medium" if "Medium" in severities else "Low"

    top_accounts = [
        {"account": node, "connections": degree[node]}
        for node in sorted(nodes, key=lambda x: (-degree[x], x))[:5]
    ]

    return {
        "risk_level": risk,
        "largest_cluster_size": len(groups[0]),
        "network_density": round(density, 3),
        "average_connections": round(avg_degree, 2),
        "mutual_connection_ratio": round(len(mutual_pairs) / e, 3),
        "suspicious_patterns_found": len(patterns),
        "total_accounts": n,
        "total_connections": e,
        "clusters_found": len(groups),

        "communities": groups,
        "top_accounts": top_accounts,
        "patterns": patterns,

        "ignored": {
            "self_connections": self_loops,
            "duplicate_connections": duplicates,
        },
        "method": "Rule-based graph analysis (connected clusters, density, hubs, mutual links)",
    }