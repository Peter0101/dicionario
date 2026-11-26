import { useState } from 'react'

const emptySignal = {
  name: '',
  meaning: '',
  example: '',
  example_libras: '',
  gramatical_category: '',
  origin: '',
  matters: '',
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: 'include',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(body.message || 'Não foi possível concluir a solicitação.')
  }
  return body
}

function Brand({ compact = false }) {
  return (
    <div className={`brand${compact ? ' brand-compact' : ''}`}>
      <span className="brand-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="brand-name">sinaliza<span>.</span></span>
    </div>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [busy, setBusy] = useState(false)
  const [activeView, setActiveView] = useState('search')
  const [signal, setSignal] = useState(emptySignal)
  const [message, setMessage] = useState(null)
  const [search, setSearch] = useState({ value: '', by: 'name' })
  const [result, setResult] = useState(null)
  const [stateChange, setStateChange] = useState({ name: '', state: 'APPROVED' })

  async function handleLogin(event) {
    event.preventDefault()
    setBusy(true)
    setLoginError('')
    try {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      })
      setUser(data.user)
      setActiveView('create')
    } catch (error) {
      setLoginError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleLogout() {
    try {
      await request('/auth/logout', { method: 'POST' })
      setUser(null)
      setActiveView('search')
      setCredentials({ username: '', password: '' })
      setMessage(null)
      setResult(null)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  async function handleCreate(event) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      await request('/signal/create', {
        method: 'POST',
        body: JSON.stringify(signal),
      })
      setSignal(emptySignal)
      setMessage({ type: 'success', text: 'Sinal cadastrado com sucesso.' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  async function handleSearch(event) {
    event.preventDefault()
    if (!search.value.trim()) return

    setBusy(true)
    setMessage(null)
    setResult(null)
    const value = encodeURIComponent(search.value.trim())
    const path = search.by === 'id' ? `/signal/id/${value}` : `/signal/name/${value}`
    try {
      const foundSignal = await request(path)
      if (foundSignal.state !== 'APPROVED') {
        setMessage({ type: 'error', text: 'Sinal não encontrado.' })
        return
      }
      setResult(foundSignal)
      setStateChange({ name: foundSignal.name, state: foundSignal.state })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message === 'Signal not found'
          ? 'Nenhum sinal aprovado encontrado. Confira o nome exato ou tente pelo ID.'
          : error.message,
      })
    } finally {
      setBusy(false)
    }
  }

  async function handleStateChange(event) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      const name = stateChange.name.trim()
      const target = await request(`/signal/name/${encodeURIComponent(name)}`)
      await request(`/signal/state/${encodeURIComponent(target.id)}`, {
        method: 'POST',
        body: JSON.stringify({ state: stateChange.state }),
      })
      if (result?.name === target.name) {
        setResult(stateChange.state === 'APPROVED' ? { ...target, state: 'APPROVED' } : null)
      }
      setMessage({ type: 'success', text: 'Estado do sinal atualizado.' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message === 'Invalid state'
          ? 'O servidor recusou o estado. Verifique a validação do endpoint de alteração.'
          : error.message,
      })
    } finally {
      setBusy(false)
    }
  }

  if (!user && activeView === 'login') {
    return (
      <main className="login-page">
        <div className="login-top login-top-with-back">
          <Brand />
          <button className="back-to-catalog" onClick={() => setActiveView('search')}>← Voltar ao catálogo</button>
        </div>
        <section className="login-card">
          <div className="login-icon" aria-hidden="true">✳</div>
          <p className="eyebrow">ÁREA DE GESTÃO</p>
          <h1>Bom ter você<br />por aqui.</h1>
          <p className="login-copy">Entre para gerenciar o catálogo de sinais.</p>
          <form className="form-stack" onSubmit={handleLogin}>
            <label>
              Usuário
              <input
                autoComplete="username"
                required
                value={credentials.username}
                onChange={(event) => setCredentials({ ...credentials, username: event.target.value })}
                placeholder="Seu nome de usuário"
              />
            </label>
            <label>
              Senha
              <input
                type="password"
                autoComplete="current-password"
                required
                value={credentials.password}
                onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
                placeholder="Sua senha"
              />
            </label>
            {loginError && <p className="form-alert error" role="alert">{loginError}</p>}
            <button className="button button-primary login-button" disabled={busy}>
              {busy ? 'Entrando…' : 'Entrar no painel'} <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="login-footnote"><span className="lock-icon" aria-hidden="true">⌑</span> Acesso protegido para equipe autorizada</p>
        </section>
        <footer className="login-footer">FEITO PARA APROXIMAR PESSOAS <span>·</span> LIBRAS</footer>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand compact />
        <div className="sidebar-label">ESPAÇO DE TRABALHO</div>
        <nav className="navigation" aria-label="Navegação principal">
          <button
            className={activeView === 'search' ? 'nav-item active' : 'nav-item'}
            onClick={() => { setActiveView('search'); setMessage(null); setResult(null) }}
          >
            <span className="nav-icon search-icon">⌕</span> Catálogo de sinais
          </button>
          {user ? (
            <button
              className={activeView === 'create' ? 'nav-item active' : 'nav-item'}
              onClick={() => { setActiveView('create'); setMessage(null) }}
            >
              <span className="nav-icon">＋</span> Cadastrar sinal
            </button>
          ) : (
            <button className="nav-item" onClick={() => { setActiveView('login'); setLoginError('') }}>
              <span className="nav-icon">↗</span> Acesso da equipe
            </button>
          )}
          {user?.role === 'admin' && (
            <button
              className={activeView === 'state' ? 'nav-item active' : 'nav-item'}
              onClick={() => { setActiveView('state'); setMessage(null) }}
            >
              <span className="nav-icon">↻</span> Mudar estado
            </button>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="api-status"><span className="status-dot" /> Servidor conectado</div>
          {user && (
            <button className="profile" onClick={handleLogout}>
              <span className="avatar">{String(user.role || 'U').slice(0, 1).toUpperCase()}</span>
              <span className="profile-copy"><strong>{user.role === 'admin' ? 'Administrador' : 'Equipe'}</strong><small>Encerrar sessão</small></span>
              <span className="logout-icon" aria-hidden="true">↗</span>
            </button>
          )}
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Sinaliza <span>/</span> {activeView === 'create' ? 'Cadastrar sinal' : activeView === 'state' ? 'Mudar estado' : 'Catálogo de sinais'}</div>
          <div className="topbar-tag"><span className="status-dot" /> API disponível</div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">{activeView === 'create' ? 'CATÁLOGO DE LIBRAS' : activeView === 'state' ? 'ADMINISTRAÇÃO' : 'ACESSÍVEL PARA TODOS'}</p>
              <h1>{activeView === 'create' ? 'Adicionar um sinal' : activeView === 'state' ? 'Mudar estado do sinal' : 'Catálogo de sinais'}</h1>
              <p className="page-description">
                {activeView === 'create'
                  ? 'Cada novo sinal ajuda a tornar a comunicação mais acessível.'
                  : activeView === 'state'
                    ? 'Informe o nome do sinal e escolha o novo estado.'
                    : 'Consulte os sinais do catálogo sem precisar entrar.'}
              </p>
            </div>
            <div className="heading-decoration" aria-hidden="true"><span>✳</span></div>
          </div>

          {message && <div className={`form-alert ${message.type}`} role="status">{message.text}</div>}

          {activeView === 'create' && user ? (
            <section className="content-card">
              <div className="card-heading">
                <div className="card-icon" aria-hidden="true">✳</div>
                <div><h2>Informações do sinal</h2><p>Preencha os campos para incluir um novo sinal no catálogo.</p></div>
                <span className="required-note"><i>*</i> obrigatório</span>
              </div>
              <form onSubmit={handleCreate}>
                <div className="form-grid">
                  <label>
                    Nome do sinal <i>*</i>
                    <input required value={signal.name} onChange={(event) => setSignal({ ...signal, name: event.target.value })} placeholder="Ex.: Bom dia" />
                  </label>
                  <label>
                    Categoria gramatical <i>*</i>
                    <input required value={signal.gramatical_category} onChange={(event) => setSignal({ ...signal, gramatical_category: event.target.value })} placeholder="Ex.: Cumprimento" />
                  </label>
                  <label className="span-two">
                    Significado <i>*</i>
                    <textarea required rows="3" value={signal.meaning} onChange={(event) => setSignal({ ...signal, meaning: event.target.value })} placeholder="Descreva o que este sinal representa..." />
                  </label>
                  <label>
                    Exemplo de uso <i>*</i>
                    <textarea required rows="3" value={signal.example} onChange={(event) => setSignal({ ...signal, example: event.target.value })} placeholder="Uma frase usando o sinal..." />
                  </label>
                  <label>
                    Exemplo em Libras <i>*</i>
                    <textarea required rows="3" value={signal.example_libras} onChange={(event) => setSignal({ ...signal, example_libras: event.target.value })} placeholder="Como o sinal aparece em Libras..." />
                  </label>
                  <label>
                    Origem <i>*</i>
                    <input required value={signal.origin} onChange={(event) => setSignal({ ...signal, origin: event.target.value })} placeholder="Ex.: Regional, histórica..." />
                  </label>
                  <label>
                    Temas relacionados <i>*</i>
                    <input required value={signal.matters} onChange={(event) => setSignal({ ...signal, matters: event.target.value })} placeholder="Ex.: educação, cotidiano" />
                  </label>
                </div>
                <div className="form-actions">
                  <p><span className="info-icon">i</span> O sinal será enviado para o catálogo.</p>
                  <button className="button button-primary" disabled={busy}>{busy ? 'Salvando…' : 'Salvar sinal'} <span aria-hidden="true">→</span></button>
                </div>
              </form>
            </section>
          ) : activeView === 'state' && user?.role === 'admin' ? (
            <section className="content-card state-card">
              <div className="card-heading">
                <div className="card-icon" aria-hidden="true">↻</div>
                <div><h2>Atualizar estado</h2><p>Essa ação está disponível somente para administradores.</p></div>
              </div>
              <form className="state-form" onSubmit={handleStateChange}>
                <label>
                  Nome do sinal
                  <input
                    required
                    value={stateChange.name}
                    onChange={(event) => setStateChange({ ...stateChange, name: event.target.value })}
                    placeholder="Ex.: Bom dia"
                  />
                </label>
                <label>
                  Novo estado
                  <select
                    value={stateChange.state}
                    onChange={(event) => setStateChange({ ...stateChange, state: event.target.value })}
                  >
                    <option value="READY">Pronto (READY)</option>
                    <option value="APPROVED">Aprovado (APPROVED)</option>
                  </select>
                </label>
                <button className="button button-primary" disabled={busy}>
                  {busy ? 'Atualizando…' : 'Salvar estado'} <span aria-hidden="true">→</span>
                </button>
              </form>
              <p className="state-help">A visualização do catálogo continua pública; somente a alteração exige acesso de administrador.</p>
            </section>
          ) : (
            <section className="content-card search-card">
              <div className="card-heading">
                <div className="card-icon search-card-icon" aria-hidden="true">⌕</div>
                <div><h2>Buscar no catálogo</h2><p>Somente sinais aprovados são exibidos.</p></div>
              </div>
              <form className="search-form" onSubmit={handleSearch}>
                <label className="search-input">
                  <span className="sr-only">Nome ou identificador do sinal</span>
                  <span aria-hidden="true">⌕</span>
                  <input
                    type={search.by === 'id' ? 'number' : 'search'}
                    min={search.by === 'id' ? '1' : undefined}
                    step={search.by === 'id' ? '1' : undefined}
                    required
                    value={search.value}
                    onChange={(event) => setSearch({ ...search, value: event.target.value })}
                    placeholder={search.by === 'name' ? 'Nome exato, por exemplo: Bom dia' : 'Digite um ID válido (1 ou maior)'}
                  />
                </label>
                <select aria-label="Buscar por" value={search.by} onChange={(event) => setSearch({ ...search, by: event.target.value })}>
                  <option value="name">Nome</option><option value="id">ID</option>
                </select>
                <button className="button button-primary" disabled={busy}>{busy ? 'Buscando…' : 'Buscar'}</button>
              </form>
              {result && (
                <article className="signal-result">
                  <div className="result-title"><div><p className="eyebrow">SINAL APROVADO · ID {result.id}</p><h3>{result.name}</h3></div><span className="result-state">Aprovado</span></div>
                  <p className="result-meaning">{result.meaning}</p>
                  <div className="result-details">
                    <div><span>Categoria</span><strong>{result.gramatical_category}</strong></div>
                    <div><span>Origem</span><strong>{result.origin}</strong></div>
                    <div><span>Temas</span><strong>{result.matters}</strong></div>
                  </div>
                  <div className="result-examples"><div><span>Exemplo de uso</span><p>{result.example}</p></div><div><span>Exemplo em Libras</span><p>{result.example_libras}</p></div></div>
                  {user?.role === 'admin' && (
                    <form className="inline-state-form" onSubmit={handleStateChange}>
                      <label htmlFor="signal-state">Estado</label>
                      <select
                        id="signal-state"
                        value={stateChange.state}
                        onChange={(event) => setStateChange({ ...stateChange, state: event.target.value })}
                      >
                        <option value="READY">Pronto (READY)</option>
                        <option value="APPROVED">Aprovado (APPROVED)</option>
                      </select>
                      <button className="button button-primary" disabled={busy}>
                        {busy ? 'Salvando…' : 'Alterar estado'}
                      </button>
                    </form>
                  )}
                </article>
              )}
            </section>
          )}
          <p className="page-note"><span>✳</span> Acessibilidade começa com uma conversa.</p>
        </div>
      </main>
    </div>
  )
}

export default App
