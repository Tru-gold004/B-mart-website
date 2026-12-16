export default function StatusTag({ status }) {
  return <span className={`tag ${status.toLowerCase()}`}>{status}</span>;
}