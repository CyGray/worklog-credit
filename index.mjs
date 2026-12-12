/** Dependency-free event and task credit allocation. */
const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
  && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
const label = (s, name) => {
  if (typeof s !== 'string' || !s.trim()) throw new TypeError(name + ' must be a nonempty string');
  return s;
};
const ordered = m => Object.fromEntries([...m].sort(([a],[b]) => a.localeCompare(b)));
const add = (m, k, v) => m.set(k,(m.get(k) ?? 0)+v);

/**
 * Each event is one credit, or each distinct task is one credit divided among
 * its contributors. Taskless events remain individually attributable.
 * Categories split each contributor's credit equally across their distinct
 * categories within the task. Date bounds are inclusive.
 */
export function allocate(entries, {mode='task', from, to}={}) {
  if (!Array.isArray(entries)) throw new TypeError('entries must be an array');
  if (!['event','task'].includes(mode)) throw new RangeError('invalid mode');
  if ((from !== undefined && !validDate(from)) || (to !== undefined && !validDate(to))
      || (from && to && from > to)) throw new RangeError('invalid date bounds');
  const ids=new Set(), groups=new Map();
  for (const e of entries) {
    if (!e || typeof e !== 'object') throw new TypeError('invalid entry');
    const id=label(e.id,'id'), actor=label(e.actor,'actor'), category=label(e.category,'category');
    if (ids.has(id)) throw new RangeError('duplicate event id: '+id);
    ids.add(id);
    if (!validDate(e.date)) throw new RangeError('invalid date: '+e.date);
    if (e.task !== undefined && e.task !== null) label(e.task,'task');
    if ((from && e.date<from)||(to && e.date>to)) continue;
    const key=mode==='task' && e.task != null ? 'task:'+e.task : 'event:'+id;
    if (!groups.has(key)) groups.set(key,new Map());
    const actors=groups.get(key);
    if (!actors.has(actor)) actors.set(actor,new Set());
    actors.get(actor).add(category);
  }
  const people=new Map(), categories=new Map();
  for (const actors of groups.values()) {
    const credit=1/actors.size;
    for (const [actor, areas] of actors) {
      add(people,actor,credit);
      for (const category of areas) add(categories,category,credit/areas.size);
    }
  }
  const total=groups.size;
  const share=new Map([...people].map(([k,v])=>[k,total?v/total:0]));
  return {total,actors:ordered(people),categories:ordered(categories),shares:ordered(share)};
}
