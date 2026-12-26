"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@nfe/i18n/provider";
import type { ChartKind } from "@nbe/rules/org";

export type ChartItem = { name: string; sub: string; ini: string };
export type ChartNode = {
  id: string;
  parent: string | null;
  kind: ChartKind;
  name: string;
  sub: string;
  extra: string;
  ini: string;
  /** Matches the search; boxes that do not are faded. */
  match: boolean;
  detail: { kind: string; lead?: string; desc: string; list: ChartItem[] };
};
export type GlanceTeam = { node: string; name: string; lead: string; ini: string; count: string };

type Box = { left: number; top: number };

const NODE_W = 200;
const NODE_H = 70;
const GAP_X = 90;
const GAP_Y = 12;
const TOP = 30;
const RESET_EVENT = "org-chart:reset";

/** Places every box: one column per level, leaves stacked top to bottom, each parent centred on its children. */
function autoLayout(nodes: ChartNode[]) {
  const children = new Map<string | null, ChartNode[]>();
  for (const node of nodes) children.set(node.parent, [...(children.get(node.parent) ?? []), node]);
  const place = new Map<string, { slot: number; depth: number }>();
  let slot = 0;
  let depth = 0;
  const visit = (node: ChartNode, level: number) => {
    const kids = children.get(node.id) ?? [];
    kids.forEach((kid) => visit(kid, level + 1));
    const at = kids.length ? (place.get(kids[0].id)!.slot + place.get(kids.at(-1)!.id)!.slot) / 2 : slot++;
    place.set(node.id, { slot: at, depth: level });
    depth = Math.max(depth, level);
  };
  (children.get(null) ?? []).forEach((root) => visit(root, 0));
  const boxes: Record<string, Box> = {};
  for (const [id, p] of place) boxes[id] = { left: p.depth * (NODE_W + GAP_X), top: TOP + p.slot * (NODE_H + GAP_Y) };
  return { boxes, depth, slots: slot };
}

/** The draggable org chart and the details panel beside it. Dragged positions last until the page is left. */
export function OrgChart({ nodes, glance, columns, initial }: { nodes: ChartNode[]; glance: GlanceTeam[]; columns: string[]; initial?: string }) {
  const { t, dir } = useI18n();
  const layout = useMemo(() => autoLayout(nodes), [nodes]);
  const [moved, setMoved] = useState<Record<string, Box>>({});
  const [selected, setSelected] = useState(nodes.some((node) => node.id === initial) ? initial! : "");
  const drag = useRef<{ id: string; x: number; y: number; from: Box; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  useEffect(() => {
    const reset = () => {
      setMoved({});
      setSelected("");
    };
    window.addEventListener(RESET_EVENT, reset);
    return () => window.removeEventListener(RESET_EVENT, reset);
  }, []);

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const boxOf = (id: string) => moved[id] ?? layout.boxes[id];
  const related = (id: string) => !selected || id === selected || byId.get(id)?.parent === selected || byId.get(selected)?.parent === id;
  const all = nodes.map((node) => boxOf(node.id));
  const width = Math.max((layout.depth + 1) * (NODE_W + GAP_X) - GAP_X, ...all.map((b) => b.left + NODE_W)) + 4;
  const height = Math.max(TOP + layout.slots * (NODE_H + GAP_Y) - GAP_Y, ...all.map((b) => b.top + NODE_H)) + 4;

  const onPointerMove = (event: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    d.moved = true;
    setMoved((current) => ({ ...current, [d.id]: { left: Math.max(0, Math.round(d.from.left + dx)), top: Math.max(0, Math.round(d.from.top + dy)) } }));
  };
  const onPointerUp = () => {
    if (drag.current) justDragged.current = drag.current.moved;
    drag.current = null;
  };

  const detail = selected ? byId.get(selected) : undefined;

  return (
    <div className="row-wrap row-wrap--start">
      <div className="org-chart">
        <div className="org-chart__canvas" dir="ltr" style={{ width, height }} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}>
          {columns.slice(0, layout.depth + 1).map((label, level) => (
            <div key={level} className="org-chart__column eyebrow" style={{ left: level * (NODE_W + GAP_X) }}>
              {label}
            </div>
          ))}
          {nodes.map((node) => {
            if (!node.parent) return null;
            const from = boxOf(node.parent);
            const to = boxOf(node.id);
            const hot = Boolean(selected) && (selected === node.id || selected === node.parent);
            const tone = hot ? "hot" : selected ? "dim" : "on";
            const px = from.left + NODE_W;
            const py = from.top + NODE_H / 2;
            const cx = to.left;
            const cy = to.top + NODE_H / 2;
            const mid = Math.round(px + (cx - px) / 2);
            const style = { opacity: node.match ? 1 : 0.3 };
            return (
              <span key={`line-${node.id}`} aria-hidden="true" className={`org-line org-line--${tone}`} style={style}>
                <span style={{ left: Math.min(px, mid), top: py - 1, width: Math.abs(mid - px) + 2, height: 2 }} />
                {cy !== py ? <span style={{ left: mid - 1, top: Math.min(py, cy) - 1, width: 2, height: Math.abs(cy - py) + 2 }} /> : null}
                <span style={{ left: Math.min(mid, cx - 9), top: cy - 1, width: Math.abs(cx - 9 - mid) + 1, height: 2 }} />
                <span className="org-line__head" style={{ left: cx - 9, top: cy - 6 }} />
              </span>
            );
          })}
          {nodes.map((node) => {
            const box = boxOf(node.id);
            const on = selected === node.id;
            return (
              <button
                key={node.id}
                type="button"
                dir={dir}
                aria-label={node.name}
                aria-pressed={on}
                className={`org-node org-node--${node.kind}`}
                style={{ left: box.left, top: box.top, opacity: node.match ? (related(node.id) ? 1 : 0.55) : 0.25 }}
                onPointerDown={(event) => {
                  event.preventDefault();
                  drag.current = { id: node.id, x: event.clientX, y: event.clientY, from: box, moved: false };
                }}
                onClick={() => {
                  if (justDragged.current) {
                    justDragged.current = false;
                    return;
                  }
                  setSelected(on ? "" : node.id);
                }}
              >
                <span className="org-node__badge">{node.ini}</span>
                <span className="org-node__text">
                  <strong>{node.name}</strong>
                  <span>{node.sub}</span>
                  <span className="org-node__extra">{node.extra}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <aside className="tcard tcard--roomy org-detail">
        {detail ? (
          <>
            <div className="cal-selected__head">
              <span className="eyebrow">{detail.detail.kind}</span>
              <button type="button" className="close-btn" aria-label={t.clearL2} onClick={() => setSelected("")}>
                ×
              </button>
            </div>
            <strong className="org-detail__name">{detail.name}</strong>
            {detail.detail.lead ? (
              <span className="muted">
                {t.managerWord}: <strong className="c-ink">{detail.detail.lead}</strong>
              </span>
            ) : null}
            {detail.detail.desc ? <p className="org-detail__desc">{detail.detail.desc}</p> : null}
            {detail.detail.list.length ? (
              <div className="col gap-8 org-detail__list">
                {detail.detail.list.map((item) => (
                  <div key={item.name} className="org-detail__item">
                    <span className="avatar avatar--sm">{item.ini}</span>
                    <span className="grow">
                      <strong className="org-detail__item-name">{item.name}</strong>
                      <span className="muted fs-12">{item.sub}</span>
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <>
            <span className="eyebrow">{t.atGlanceT}</span>
            <div className="col">
              {glance.map((team) => (
                <button key={team.node} type="button" className="glance-row" onClick={() => setSelected(team.node)}>
                  <span className="glance-row__mark">{team.ini}</span>
                  <span className="grow">
                    <strong className="glance-row__name">{team.name}</strong>
                    <span className="muted fs-12 ellipsis">{team.lead}</span>
                  </span>
                  <span className="pill">{team.count}</span>
                </button>
              ))}
            </div>
            <p className="muted fs-12 lh">{t.dragHint}</p>
          </>
        )}
      </aside>
    </div>
  );
}

/** "Reset layout": puts every dragged box back and clears the selection. */
export function ResetLayoutButton() {
  const { t } = useI18n();
  return (
    <button type="button" className="btn-2" onClick={() => window.dispatchEvent(new Event(RESET_EVENT))}>
      {t.resetLayout}
    </button>
  );
}
