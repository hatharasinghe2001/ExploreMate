// Renders a country flag image from flagcdn.com.
// Emoji flags don't render on Windows, so we use images instead.
function Flag({ code, name, className = 'h-4 w-6' }) {
  const lower = code.toLowerCase();
  return (
    <img
      src={`https://flagcdn.com/w80/${lower}.png`}
      srcSet={`https://flagcdn.com/w160/${lower}.png 2x`}
      alt={`Flag of ${name}`}
      loading="lazy"
      className={`inline-block rounded-sm object-cover shadow-sm ${className}`}
    />
  );
}

export default Flag;
