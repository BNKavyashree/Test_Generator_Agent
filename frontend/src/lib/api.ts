export type RunPayload = {
  application_url: string;
  test_name: string;
  test_description: string;
}

export type ScenarioItem = {
  id: string;
  title?: string;
  steps?: unknown;
  expected_results?: unknown;
  preconditions?: unknown;
  priority?: string;
  kind?: string;
}

export type RunResponse = { run_id: string };

export async function startRun(payload: RunPayload): Promise<RunResponse> {
  const res = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchScenarios(payload: RunPayload): Promise<ScenarioItem[]> {
  const params = new URLSearchParams({
    application_url: payload.application_url,
    test_description: payload.test_description,
    force_regenerate: 'true',
  });
  const res = await fetch(`/api/tests/${encodeURIComponent(payload.test_name)}/scenarios?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function runMany(payload: RunPayload & { scenarios: ScenarioItem[] }): Promise<RunResponse> {
  const res = await fetch(`/api/tests/${encodeURIComponent(payload.test_name)}/run-many`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function streamLogs(runId: string, onMessage: (data: any) => void) {
  const es = new EventSource(`/api/stream/${runId}`);
  es.onmessage = (e) => {
    try { onMessage(JSON.parse(e.data)); } catch { /* ignore */ }
  };
  return () => es.close();
}

export async function fetchReport(): Promise<string> {
  const res = await fetch('/api/report');
  if (res.status === 404) return '';
  if (!res.ok) throw new Error(await res.text());
  return res.text();
}

export async function listArtifacts(): Promise<string[]> {
  const res = await fetch('/api/artifacts');
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function listTests(): Promise<any[]> {
  const res = await fetch(`/api/tests?bust=${Date.now()}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export type TestArtifacts = {
  test_cases_url: string | null
  test_cases_json_url: string | null
  script_url: string | null
  exploration_url: string | null
}

/* export async function getTest(name: string): Promise<any> {
  const res = await fetch(`/api/tests/${encodeURIComponent(name)}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
} */

export async function saveTestCode(name: string, code: string): Promise<{ok: boolean}> {
  const res = await fetch(`/api/tests/${encodeURIComponent(name)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code })
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
} 

export async function startCodegen(name: string, url?: string) {
  const res = await fetch(`/api/tests/${encodeURIComponent(name)}/codegen`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(url ? { url } : {}),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}



export async function getTest(name: string) {
  const res = await fetch(`/api/tests/${encodeURIComponent(name)}`, {
    method: "GET",
    cache: "no-store",
    headers: { "Accept": "application/json" }
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function getTestArtifacts(name: string): Promise<TestArtifacts> {
  const res = await fetch(`/api/tests/${encodeURIComponent(name)}/artifacts`, {
    method: 'GET',
    cache: 'no-store',
    headers: { 'Accept': 'application/json' },
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}









