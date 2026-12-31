import { serveCachedJson } from '../lib/cached-json.js';

const GITHUB_GRAPHQL_QUERY = `{
    a: repository(owner: "MizuExodus", name: "mizuexodus.pages.dev") { stargazers { totalCount } forks { totalCount } }

    z: user(login: "MizuExodus") {
        repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC) {
            nodes {
                stargazerCount
                forkCount
            }
        }
        contributionsCollection {
            totalCommitContributions
        }
        pullRequests(first: 1) {
            totalCount
        }
        issues(first: 1) {
            totalCount
        }
        repositoriesContributedTo(first: 1, contributionTypes: [COMMIT, ISSUE, PULL_REQUEST, REPOSITORY]) {
            totalCount
        }
    }
}`;

export function onRequestGet({ env, request, waitUntil }) {
    return serveCachedJson({
        request,
        waitUntil,
        cachePath: '/fetchgithub',
        freshTtlMs: 600 * 1000,
        maxServeTtlMs: 3600 * 1000,
        cacheRetentionSec: 86400,
        clientMaxAgeSec: 300,
        canRefresh: Boolean(env?.GITHUB_TOKEN),
        fetcher: () => fetchData(env),
        validate: isValidGithubPayload,
        errorMessage: 'GitHub stats temporarily unavailable'
    });
}

function isValidGithubPayload(data) {
    return Array.isArray(data)
        && data.length >= 2
        && Array.isArray(data[0])
        && data[0].length === 2
        && Array.isArray(data[1])
        && data[1].length === 6;
}

async function fetchData(env) {
    if (!env?.GITHUB_TOKEN) {
        const err = new Error('Missing GITHUB_TOKEN');
        err.status = 503;
        err.publicMessage = 'GitHub integration is not configured';
        throw err;
    }

    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        redirect: 'error',
        headers: {
            'accept': 'application/json',
            'content-type': 'application/json',
            'authorization': `bearer ${env.GITHUB_TOKEN}`,
            'user-agent': 'mizuexodus-pages'
        },
        body: JSON.stringify({ query: GITHUB_GRAPHQL_QUERY }),
        signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
        throw new Error(`GitHub API HTTP ${response.status}`);
    }

    const payload = await response.json();
    if (!payload || (Array.isArray(payload.errors) && payload.errors.length > 0) || !payload.data) {
        throw new Error('GitHub GraphQL error');
    }

    const repo = payload.data.a;
    const user = payload.data.z;
    if (
        typeof repo?.stargazers?.totalCount !== 'number'
        || typeof repo?.forks?.totalCount !== 'number'
        || !Array.isArray(user?.repositories?.nodes)
        || typeof user?.contributionsCollection?.totalCommitContributions !== 'number'
        || typeof user?.pullRequests?.totalCount !== 'number'
        || typeof user?.issues?.totalCount !== 'number'
        || typeof user?.repositoriesContributedTo?.totalCount !== 'number'
    ) {
        throw new Error('Unexpected GitHub GraphQL response shape');
    }

    const statsArr = [
        user.repositories.nodes.reduce((sum, node) => sum + (node?.stargazerCount || 0), 0),
        user.repositories.nodes.reduce((sum, node) => sum + (node?.forkCount || 0), 0),
        user.contributionsCollection.totalCommitContributions,
        user.pullRequests.totalCount,
        user.issues.totalCount,
        user.repositoriesContributedTo.totalCount
    ];

    return [
        [repo.stargazers.totalCount, repo.forks.totalCount],
        statsArr
    ];
}
