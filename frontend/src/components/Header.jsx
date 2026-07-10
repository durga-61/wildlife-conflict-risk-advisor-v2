import ContourBackground from './ContourBackground'

export default function Header({ graniteConfigured }) {
  return (
    <header className="site-header">
      <ContourBackground />
      <div className="header-inner">
        <p className="eyebrow">Field Assessment Console — IBM watsonx</p>
        <h1 className="headline">Know the risk before it reaches the field.</h1>
        <p className="subhead">
          Select a species and season to get an explainable conflict risk
          assessment, or ask a free-text question grounded in the wildlife
          conflict knowledge base.
        </p>
        <div className="header-meta">
          <div className="meta-item">
            <strong>Species tracked</strong>
            Elephant · Leopard · Bear · Wild Boar · Monkey
          </div>
          <div className="meta-item">
            <strong>Assessment engine</strong>
            Rule-based, explainable
          </div>
          <div className="meta-item">
            <strong>Q&amp;A source</strong>
            {graniteConfigured ? 'IBM watsonx Orchestrate (Granite)' : 'Local knowledge base'}
          </div>
        </div>
      </div>
    </header>
  )
}
