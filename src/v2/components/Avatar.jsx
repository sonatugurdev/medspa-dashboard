export default function Avatar({ person, size = 46, unread = false }) {
  const initials = person?.initials || "?";
  if (person?.photo) {
    return (
      <div className="avt photo" style={{ width: size, height: size }}>
        <img src={person.photo} alt="" />
        {unread && <span className="unread" />}
      </div>
    );
  }
  return (
    <div
      className="avt mono"
      title={person?.noScan ? "Scan not finished yet" : undefined}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.32) }}
    >
      {initials}
      {unread && <span className="unread" />}
    </div>
  );
}
