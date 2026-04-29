const API_BASE = 'http://localhost:8000';

export async function fetchOverview() {
    try {
        const res = await fetch(`${API_BASE}/analytics/overview`);
        if (!res.ok) throw new Error('API Error');
        return await res.json();
    } catch {
        // Mock data fallback if MongoDB backend isn't answering due to docker missing
        return {
            retention_rate: "84.5%",
            churn_percent: "15.5%",
            revenue_growth: "+12.4%",
            active_customers_count: 1420
        };
    }
}

export async function fetchCustomers() {
    try {
        const res = await fetch(`${API_BASE}/customers/`);
        if (!res.ok) throw new Error('API Error');
        return await res.json();
    } catch {
        // Mock data fallback 
        return [
            { _id: '1', name: 'Alice Smith', email: 'alice@example.com', churn_probability: 0.8 },
            { _id: '2', name: 'Bob Jones', email: 'bob@example.com', churn_probability: 0.1 },
            { _id: '3', name: 'Acme Corp', email: 'admin@acme.com', churn_probability: 0.45 },
        ];
    }
}
