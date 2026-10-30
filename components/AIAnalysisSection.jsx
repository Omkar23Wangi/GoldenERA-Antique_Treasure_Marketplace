"use client";

import { useState } from 'react';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatINR = (val) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

const HEADING = '#7b3306';
const AMBER_LIGHT = '#fef3c7';
const AMBER_MID = '#d97706';
const AMBER_DARK = '#92400e';

const riskColor = (level) => {
  switch ((level || '').toLowerCase()) {
    case 'high':   return { bg: '#fef2f2', border: '#fca5a5', text: '#991b1b', badge: '#dc2626' };
    case 'medium': return { bg: '#fffbeb', border: '#fcd34d', text: '#92400e', badge: '#d97706' };
    default:       return { bg: '#f0fdf4', border: '#86efac', text: '#166534', badge: '#16a34a' };
  }
};

const priorityBg = (level) => {
  switch ((level || '').toLowerCase()) {
    case 'high':   return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
    case 'medium': return { bg: '#fffbeb', color: '#92400e', border: '#fde68a' };
    default:       return { bg: '#f0fdf4', color: '#166534', border: '#bbf7d0' };
  }
};

const demandColor = (level) => {
  switch ((level || '').toLowerCase()) {
    case 'high':    return '#16a34a';
    case 'medium':  return '#d97706';
    case 'emerging': return '#7c3aed';
    default:        return '#6b7280';
  }
};

// ─── Loader ───────────────────────────────────────────────────────────────────
function AILoader() {
  return (
    <div style={{ textAlign: 'center', padding: '40px 16px' }}>
      <div style={{
        width: 56, height: 56,
        border: `3px solid ${AMBER_LIGHT}`,
        borderTop: `3px solid ${AMBER_MID}`,
        borderRadius: '50%',
        animation: 'aiSpin 0.9s linear infinite',
        margin: '0 auto 16px',
      }} />
      <p style={{ fontWeight: 700, color: HEADING, fontSize: 15, margin: '0 0 4px' }}>AI is analyzing your data…</p>
      <p style={{ color: '#6b7280', fontSize: 13, margin: 0 }}>Fetching metrics · Running predictions · Generating insights</p>
      <style>{`@keyframes aiSpin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ─── History Modal ────────────────────────────────────────────────────────────
function HistoryModal({ history, onClose, onView, onDelete, loadingId }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.4)',
        zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 16,
          boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
          width: '100%', maxWidth: 680,
          maxHeight: '80vh',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Modal Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '20px 24px',
          borderBottom: '1px solid #f3f4f6',
        }}>
          <div>
            <h3 style={{ margin: 0, color: HEADING, fontWeight: 700, fontSize: 18 }}>Prediction History</h3>
            <p style={{ margin: '2px 0 0', color: '#6b7280', fontSize: 13 }}>{history.length} saved analyses</p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#f9fafb', border: '1px solid #e5e7eb',
              borderRadius: 8, padding: '6px 12px',
              cursor: 'pointer', color: '#374151', fontWeight: 600, fontSize: 13,
            }}
          >✕ Close</button>
        </div>

        {/* Modal Body */}
        <div style={{ overflowY: 'auto', padding: '16px 24px', flex: 1 }}>
          {history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#9ca3af' }}>
              <p style={{ fontSize: 36, margin: '0 0 8px' }}>🔮</p>
              <p style={{ margin: 0 }}>No predictions yet. Generate one first.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {history.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: '#f9fafb', border: '1px solid #e5e7eb',
                    borderRadius: 12, padding: '14px 16px',
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'flex-start', gap: 12, flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: '0 0 2px', fontWeight: 700, color: HEADING, fontSize: 14 }}>{item.title}</p>
                    <p style={{ margin: '0 0 4px', color: AMBER_MID, fontSize: 12, fontWeight: 600 }}>{item.growthRate}</p>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: 12, lineHeight: 1.5 }}>{item.summary}</p>
                    <p style={{ margin: '4px 0 0', color: '#9ca3af', fontSize: 11 }}>
                      {new Date(item.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      onClick={() => onView(item)}
                      style={{
                        padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
                        background: AMBER_LIGHT, border: `1px solid #fde68a`,
                        color: AMBER_DARK, fontWeight: 600, fontSize: 12,
                      }}
                    >View</button>
                    <button
                      onClick={() => onDelete(item.id)}
                      disabled={loadingId === item.id}
                      style={{
                        padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
                        background: '#fef2f2', border: '1px solid #fecaca',
                        color: '#b91c1c', fontWeight: 600, fontSize: 12,
                        opacity: loadingId === item.id ? 0.5 : 1,
                      }}
                    >Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AIAnalysisSection() {
  const [loading, setLoading] = useState(false);
  const [currentPrediction, setCurrentPrediction] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/admin/predictions');
      const data = await res.json();
      if (res.ok) setHistory(data.predictions || []);
    } catch (e) { console.error(e); }
    finally { setHistoryLoading(false); }
  };

  const handleNewPrediction = async () => {
    setLoading(true);
    setError(null);
    setCurrentPrediction(null);
    try {
      const res = await fetch('/api/admin/predictions', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate prediction');
      setCurrentPrediction(data.prediction);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleShowHistory = async () => {
    await fetchHistory();
    setShowHistory(true);
  };

  const handleViewHistorical = (item) => {
    setCurrentPrediction(item);
    setShowHistory(false);
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await fetch('/api/admin/predictions', { method: 'DELETE', body: JSON.stringify({ id }) });
      setHistory((prev) => prev.filter((p) => p.id !== id));
      if (currentPrediction?.id === id) setCurrentPrediction(null);
    } catch (e) { console.error(e); }
    finally { setDeletingId(null); }
  };

  const analysis = currentPrediction?.analysis || {};
  const metrics = currentPrediction?.metricsData || {};

  return (
    <>
      {/* Card wrapper — matches existing dashboard cards */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">

        {/* ── Header Row ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: HEADING }}>
              AI Data Analysis &amp; Predictions
            </h2>
            <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: 13 }}>
              Powered by AI — analyzes live store data for growth forecasts &amp; insights
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              id="btn-ai-history"
              onClick={handleShowHistory}
              disabled={historyLoading}
              style={{
                padding: '8px 16px', borderRadius: 8, cursor: 'pointer',
                background: '#fff', border: '1px solid #d1d5db',
                color: '#374151', fontWeight: 600, fontSize: 13,
                display: 'flex', alignItems: 'center', gap: 6,
                opacity: historyLoading ? 0.7 : 1,
              }}
            >
              {historyLoading ? '⏳' : '📜'} History
            </button>
            <button
              id="btn-ai-new-prediction"
              onClick={handleNewPrediction}
              disabled={loading}
              style={{
                padding: '8px 18px', borderRadius: 8, cursor: 'pointer',
                background: HEADING, border: 'none',
                color: '#fff', fontWeight: 700, fontSize: 13,
                display: 'flex', alignItems: 'center', gap: 6,
                opacity: loading ? 0.7 : 1,
                boxShadow: '0 2px 8px rgba(123,51,6,0.25)',
              }}
            >
              {loading ? '⏳ Analyzing…' : '🔮 New Prediction'}
            </button>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid #f3f4f6', marginBottom: 20 }} />

        {/* ── Empty State ── */}
        {!loading && !currentPrediction && !error && (
          <div style={{ textAlign: 'center', padding: '32px 16px' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: AMBER_LIGHT, border: `2px solid #fde68a`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, margin: '0 auto 16px',
            }}>🤖</div>
            <h3 style={{ margin: '0 0 8px', color: HEADING, fontWeight: 700, fontSize: 16 }}>
              AI-Powered Business Intelligence
            </h3>
            <p style={{ margin: '0 0 20px', color: '#6b7280', fontSize: 13, lineHeight: 1.7, maxWidth: 440, marginLeft: 'auto', marginRight: 'auto' }}>
              Click <strong style={{ color: HEADING }}>"New Prediction"</strong> to let AI analyze your orders, revenue, products &amp; customers — and generate growth predictions &amp; actionable insights.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
              {['📈 Growth Forecast', '💰 Revenue Projection', '🏺 Category Analysis', '👥 Customer Trends', '⚠️ Risk Assessment', '🎯 Action Recommendations'].map((f) => (
                <span key={f} style={{
                  padding: '5px 12px', borderRadius: 20,
                  background: AMBER_LIGHT, border: '1px solid #fde68a',
                  color: AMBER_DARK, fontSize: 12, fontWeight: 500,
                }}>{f}</span>
              ))}
            </div>
          </div>
        )}

        {/* ── Error ── */}
        {error && !loading && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '14px 16px', background: '#fef2f2',
            border: '1px solid #fecaca', borderRadius: 10,
          }}>
            <span style={{ fontSize: 22 }}>⚠️</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 700, color: '#991b1b', fontSize: 14 }}>AI Analysis Failed</p>
              <p style={{ margin: 0, color: '#b91c1c', fontSize: 12 }}>{error}</p>
            </div>
            <button
              onClick={handleNewPrediction}
              style={{
                padding: '6px 14px', borderRadius: 8, cursor: 'pointer',
                background: HEADING, border: 'none', color: '#fff', fontWeight: 600, fontSize: 13,
              }}
            >Retry</button>
          </div>
        )}

        {/* ── Loading ── */}
        {loading && <AILoader />}

        {/* ── Results ── */}
        {currentPrediction && !loading && (() => {
          const gp = analysis.growthPrediction || {};
          const rf = analysis.revenueForecast || {};
          const cats = analysis.categoryAnalysis || [];
          const insights = analysis.keyInsights || [];
          const trends = analysis.customerTrends || [];
          const actions = analysis.recommendedActions || [];
          const risks = analysis.riskAssessment || [];

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Title + badge row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: HEADING }}>{currentPrediction.title}</p>
                  <p style={{ margin: '2px 0 0', color: '#9ca3af', fontSize: 12 }}>
                    Generated {new Date(currentPrediction.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>
                <span style={{
                  padding: '5px 14px', borderRadius: 20,
                  background: '#f0fdf4', border: '1px solid #86efac',
                  color: '#166534', fontWeight: 700, fontSize: 13,
                }}>
                  {gp.trend === 'upward' ? '↑' : gp.trend === 'downward' ? '↓' : '→'} {currentPrediction.growthRate}
                </span>
              </div>

              {/* Summary */}
              <div style={{
                padding: '14px 16px', background: '#fffbeb',
                border: '1px solid #fde68a', borderRadius: 10,
              }}>
                <p style={{ margin: 0, color: '#78350f', fontSize: 13, lineHeight: 1.7 }}>
                  {analysis.executiveSummary || analysis.summary || currentPrediction.summary}
                </p>
              </div>

              {/* Metric Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(175px,1fr))', gap: 12 }}>
                {[
                  { label: 'Current Revenue',   value: formatINR(rf.currentRevenue || metrics.totalRevenue), icon: '💰' },
                  { label: 'Projected Revenue',  value: formatINR(rf.projectedRevenue), icon: '📈' },
                  { label: 'Growth Rate',        value: gp.percentage || currentPrediction.growthRate, icon: '🚀' },
                  { label: 'Confidence',         value: rf.confidence || '—', icon: '🎯' },
                  { label: 'Avg Order Value',    value: formatINR(metrics.avgOrderValue), icon: '🛒' },
                  { label: 'Timeframe',          value: gp.timeframe || '30 Days', icon: '📅' },
                ].map((m) => (
                  <div key={m.label} style={{
                    background: '#f9fafb', border: '1px solid #e5e7eb',
                    borderRadius: 10, padding: '14px 16px',
                    display: 'flex', alignItems: 'center', gap: 12,
                  }}>
                    <span style={{
                      width: 38, height: 38, borderRadius: 8,
                      background: AMBER_LIGHT, display: 'flex',
                      alignItems: 'center', justifyContent: 'center',
                      fontSize: 18, flexShrink: 0,
                    }}>{m.icon}</span>
                    <div>
                      <p style={{ margin: 0, fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px' }}>{m.label}</p>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: HEADING }}>{m.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Growth Rationale */}
              {gp.rationale && (
                <div style={{ padding: '12px 16px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10 }}>
                  <p style={{ margin: '0 0 4px', fontSize: 11, fontWeight: 700, color: '#166534', textTransform: 'uppercase', letterSpacing: '.4px' }}>📊 Growth Prediction Rationale</p>
                  <p style={{ margin: 0, color: '#166534', fontSize: 13, lineHeight: 1.6 }}>{gp.rationale}</p>
                </div>
              )}

              {/* Two column: Category + Insights */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>

                {/* Category Analysis */}
                {cats.length > 0 && (
                  <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10, padding: '16px' }}>
                    <h4 style={{ margin: '0 0 14px', color: HEADING, fontWeight: 700, fontSize: 14 }}>🏺 Category Analysis</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {cats.map((cat, i) => (
                        <div key={i} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '10px 12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
                            <span style={{ fontWeight: 600, color: '#1f2937', fontSize: 13 }}>{cat.category}</span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <span style={{
                                fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                                color: demandColor(cat.demandLevel),
                                background: demandColor(cat.demandLevel) + '18',
                                border: `1px solid ${demandColor(cat.demandLevel)}40`,
                              }}>{cat.demandLevel}</span>
                              <span style={{ fontSize: 12, fontWeight: 700, color: '#16a34a' }}>{cat.growthPotential}</span>
                            </div>
                          </div>
                          {cat.recommendation && (
                            <p style={{ margin: 0, color: '#6b7280', fontSize: 12, lineHeight: 1.5 }}>💡 {cat.recommendation}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Key Insights + Customer Trends */}
                {(insights.length > 0 || trends.length > 0) && (
                  <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10, padding: '16px' }}>
                    {insights.length > 0 && (
                      <>
                        <h4 style={{ margin: '0 0 12px', color: HEADING, fontWeight: 700, fontSize: 14 }}>🔍 Key Insights</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: trends.length > 0 ? 16 : 0 }}>
                          {insights.map((ins, i) => (
                            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                              <span style={{
                                width: 22, height: 22, borderRadius: '50%',
                                background: HEADING, color: '#fff',
                                fontSize: 11, fontWeight: 700,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                              }}>{i + 1}</span>
                              <p style={{ margin: 0, color: '#374151', fontSize: 13, lineHeight: 1.6, paddingTop: 2 }}>{ins}</p>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                    {trends.length > 0 && (
                      <>
                        <h4 style={{ margin: '0 0 10px', color: HEADING, fontWeight: 700, fontSize: 14 }}>👥 Customer Trends</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {trends.map((t, i) => (
                            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', background: AMBER_MID, flexShrink: 0, marginTop: 7 }} />
                              <p style={{ margin: 0, color: '#6b7280', fontSize: 13, lineHeight: 1.6 }}>{t}</p>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Recommended Actions */}
              {actions.length > 0 && (
                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10, padding: '16px' }}>
                  <h4 style={{ margin: '0 0 14px', color: HEADING, fontWeight: 700, fontSize: 14 }}>🎯 Recommended Actions</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 12 }}>
                    {actions.map((act, i) => {
                      const pc = priorityBg(act.priority);
                      return (
                        <div key={i} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '12px 14px' }}>
                          <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                            <span style={{
                              padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                              background: pc.bg, color: pc.color, border: `1px solid ${pc.border}`,
                            }}>{act.priority} Priority</span>
                            <span style={{
                              padding: '3px 10px', borderRadius: 20, fontSize: 11,
                              background: '#f3f4f6', color: '#6b7280', border: '1px solid #e5e7eb',
                            }}>{act.impact}</span>
                          </div>
                          <p style={{ margin: '0 0 4px', fontWeight: 700, color: '#1f2937', fontSize: 13 }}>{act.title}</p>
                          <p style={{ margin: 0, color: '#6b7280', fontSize: 12, lineHeight: 1.6 }}>{act.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Risk Assessment */}
              {risks.length > 0 && (
                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10, padding: '16px' }}>
                  <h4 style={{ margin: '0 0 12px', color: HEADING, fontWeight: 700, fontSize: 14 }}>⚠️ Risk Assessment</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {risks.map((r, i) => {
                      const rc = riskColor(r.level);
                      return (
                        <div key={i} style={{
                          background: rc.bg, borderLeft: `4px solid ${rc.border}`,
                          borderRadius: 8, padding: '10px 14px',
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontWeight: 600, color: '#1f2937', fontSize: 13 }}>{r.risk}</span>
                            <span style={{
                              background: rc.badge, color: '#fff',
                              padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                            }}>{r.level}</span>
                          </div>
                          {r.mitigation && (
                            <p style={{ margin: '6px 0 0', color: rc.text, fontSize: 12, lineHeight: 1.5 }}>🛡 {r.mitigation}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Data Snapshot */}
              {Object.keys(metrics).length > 0 && (
                <div style={{ background: '#f9fafb', border: '1px dashed #d1d5db', borderRadius: 10, padding: '16px' }}>
                  <h4 style={{ margin: '0 0 12px', color: HEADING, fontWeight: 700, fontSize: 14 }}>📋 Data Snapshot Used</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 10 }}>
                    {[
                      { label: 'Total Orders',    value: metrics.totalOrders },
                      { label: 'Customers',        value: metrics.totalCustomers },
                      { label: 'Products',         value: metrics.totalProducts },
                      { label: 'Pending Orders',   value: metrics.statusCounts?.pending },
                      { label: 'Delivered',        value: metrics.statusCounts?.delivered },
                      { label: 'Cancelled',        value: metrics.statusCounts?.cancelled },
                    ].map((s) => (
                      <div key={s.label} style={{
                        background: '#fff', border: '1px solid #e5e7eb',
                        borderRadius: 8, padding: '10px 12px',
                      }}>
                        <p style={{ margin: '0 0 2px', fontSize: 10, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px' }}>{s.label}</p>
                        <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: HEADING }}>{s.value ?? '—'}</p>
                      </div>
                    ))}
                  </div>
                  {metrics.generatedAt && (
                    <p style={{ margin: '10px 0 0', color: '#9ca3af', fontSize: 11, textAlign: 'right' }}>
                      Data snapshot: {new Date(metrics.generatedAt).toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              )}

            </div>
          );
        })()}
      </div>

      {/* History Modal */}
      {showHistory && (
        <HistoryModal
          history={history}
          onClose={() => setShowHistory(false)}
          onView={handleViewHistorical}
          onDelete={handleDelete}
          loadingId={deletingId}
        />
      )}
    </>
  );
}
