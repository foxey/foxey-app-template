// Sample data for the demo screens. Replace with your own data layer.
// Statuses: due, done, overdue, pending (saved on this device, not sent).

const DAY = 24 * 60 * 60 * 1000;
const at = (offsetDays, hour) => {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  return new Date(d.getTime() + offsetDays * DAY);
};

export const tasks = [
  { id: 'a', title: 'Water the plants', when: at(-2, 9), status: 'overdue', note: 'Kitchen and living room.' },
  { id: 'b', title: "Today's task", when: at(0, 9), status: 'due', note: 'The one thing that matters today.' },
  { id: 'c', title: 'Check the post', when: at(1, 14), status: 'due', note: 'Planned for tomorrow.' },
  { id: 'd', title: 'Appointment', when: at(9, 10), status: 'due', note: 'Bring the form.' },
];

export const STATUS = {
  due: { icon: 'schedule', label: 'Not done yet' },
  done: { icon: 'check-circle', label: 'Done' },
  overdue: { icon: 'warning', label: 'Overdue' },
  pending: { icon: 'sync', label: 'Saved on this device, not sent' },
};

export const getTask = (id) => tasks.find((t) => t.id === id);
/** Replaces all tasks, for the design gallery and tests. */
export const replaceTasks = (list) => tasks.splice(0, tasks.length, ...list);
export { at as dayAt };
export const setStatus = (id, status) => {
  const t = getTask(id);
  if (t) t.status = status;
};

const lang = () => document.documentElement.lang || 'en';
export const fmtDate = (d) => new Intl.DateTimeFormat(lang(), { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
export const fmtTime = (d) => new Intl.DateTimeFormat(lang(), { hour: '2-digit', minute: '2-digit' }).format(d);
export const fmtMonth = (d) => new Intl.DateTimeFormat(lang(), { month: 'long', year: 'numeric' }).format(d);
export const sameDay = (a, b) => a.toDateString() === b.toDateString();
