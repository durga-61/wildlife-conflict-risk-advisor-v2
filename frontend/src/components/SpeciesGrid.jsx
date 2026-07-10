import SpeciesIcon from './SpeciesIcon'

export default function SpeciesGrid({ species, selected, onSelect }) {
  return (
    <div className="species-grid">
      {species.map((s) => (
        <button
          key={s.key}
          type="button"
          className={`species-card${selected === s.key ? ' selected' : ''}`}
          onClick={() => onSelect(s.key)}
          aria-pressed={selected === s.key}
        >
          <SpeciesIcon icon={s.icon} className="species-card-icon" />
          <p className="species-card-name">{s.display_name}</p>
          <p className="species-card-sci">{s.scientific_name}</p>
        </button>
      ))}
    </div>
  )
}
