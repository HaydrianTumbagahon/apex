export default function Words({ text }) {
  return (
    <span aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="ap-wm"><span className="ap-wi">{w}</span></span>{' '}
        </span>
      ))}
    </span>
  );
}