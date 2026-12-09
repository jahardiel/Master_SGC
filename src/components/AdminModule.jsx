import { formatLabNumber } from '../data/labNumbers';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, ROLES } from '../data/initialData';
import {
  ShieldCheck,
  History,
  Sliders,
  Plus,
  Trash2,
  CheckCircle,
  Users,
  Database,
  Lock,
} from 'lucide-react';

export const AdminModule = () => {
  const {
    auditLogs,
    currentRole,
    categoryTemplates,
    updateCategoryTemplate,
  } = useApp();

  const [activeTab, setActiveTab] = useState('audit'); // 'audit' | 'roles' | 'templates'
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES.MEDICION);
  
  const [fields, setFields] = useState(categoryTemplates[selectedCategory] || []);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldKey, setNewFieldKey] = useState('');

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setFields(categoryTemplates[cat] || []);
  };

  const handleAddField = () => {
    if (!newFieldLabel.trim()) return;
    const key = newFieldKey.trim() || newFieldLabel.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const updated = [...fields, { label: newFieldLabel, key, type: 'text' }];
    setFields(updated);
    updateCategoryTemplate(selectedCategory, updated);
    setNewFieldLabel('');
    setNewFieldKey('');
  };

  const handleRemoveField = (index) => {
    const updated = fields.filter((_, i) => i !== index);
    setFields(updated);
    updateCategoryTemplate(selectedCategory, updated);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <ShieldCheck style={{ color: 'var(--accent)' }} /> Módulo de Administración, Auditoría & Plantillas
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Matriz de permisos por rol, trazabilidad de auditoría inalterable y configuración de formatos oficiales.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('audit')}
          className={`btn ${activeTab === 'audit' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px' }}
        >
          <History size={16} /> Registro de Auditoría ({formatLabNumber(auditLogs.length, 0)})
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          className={`btn ${activeTab === 'templates' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px' }}
        >
          <Sliders size={16} /> Configuración de Plantillas / Formatos
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={`btn ${activeTab === 'roles' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '50px' }}
        >
          <Users size={16} /> Matriz de Permisos por Rol
        </button>
      </div>

      {/* TAB 1: Registro de Auditoría */}
      {activeTab === 'audit' && (
        <div className="table-responsive glass-card">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Fecha y Hora</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Acción / Evento</th>
                <th>Detalles de la Operación</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td style={{ fontSize: '0.82rem', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                    {log.timestamp}
                  </td>
                  <td style={{ fontWeight: 600 }}>{log.user}</td>
                  <td>
                    <span className="badge" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
                      {log.role}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '0.85rem' }}>
                    {log.action}
                  </td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: Configuración de Plantillas Dinámicas por Categoría */}
      {activeTab === 'templates' && (
        <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '1.5rem' }}>
          {/* Selector de Categoría */}
          <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Seleccionar Categoría
            </h3>
            {Object.values(CATEGORIES).map((cat) => (
              <button
                key={cat}
                onClick={() => handleSelectCategory(cat)}
                className={`sidebar-nav-item ${selectedCategory === cat ? 'active' : ''}`}
                style={{ fontSize: '0.88rem' }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Editor de Campos de la Categoría */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>
              Campos Personalizables para: <span style={{ color: 'var(--accent)' }}>{selectedCategory}</span>
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              Permite ajustar los campos específicos de cada inventario cuando se suministren los formatos oficiales del laboratorio.
            </p>

            {/* Lista de Campos Existentes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {fields.map((f, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: 'var(--bg-input)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{f.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                      Clave de campo: {f.key} (Tipo: {f.type})
                    </div>
                  </div>
                  {currentRole.canAdmin && (
                    <button
                      onClick={() => handleRemoveField(idx)}
                      className="btn btn-danger"
                      style={{ padding: '0.35rem 0.6rem' }}
                      title="Eliminar Campo de la Plantilla"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Formulario para Agregar Nuevo Campo */}
            {currentRole.canAdmin ? (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--accent)' }}>
                  + Agregar Nuevo Campo a la Plantilla
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'flex-end' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Etiqueta del Campo</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: Tolerancia Volumétrica"
                      value={newFieldLabel}
                      onChange={(e) => setNewFieldLabel(e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Clave Interna (Opcional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ej: tolerancia_vol"
                      value={newFieldKey}
                      onChange={(e) => setNewFieldKey(e.target.value)}
                    />
                  </div>

                  <button onClick={handleAddField} className="btn btn-primary">
                    <Plus size={18} /> Agregar
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '0.85rem', color: 'var(--status-proximo)', padding: '0.75rem', background: 'var(--status-proximo-bg)', borderRadius: '6px' }}>
                🔒 Requiere rol de Administrador para modificar las plantillas del laboratorio.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Permisos por Rol */}
      {activeTab === 'roles' && (
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Matriz de Roles y Permisos</h3>
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Rol de Usuario</th>
                  <th>Visualización de Inventarios</th>
                  <th>Alta / Edición de Equipos</th>
                  <th>Registro de Calibraciones</th>
                  <th>Registro de Mantenimientos</th>
                  <th>Edición de Plantillas</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(ROLES).map((role) => (
                  <tr key={role.key}>
                    <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{role.name}</td>
                    <td>✅ Sí</td>
                    <td>{role.canEdit ? '✅ Sí' : '❌ No (Solo Lectura)'}</td>
                    <td>{role.canEdit ? '✅ Sí' : '❌ No'}</td>
                    <td>{role.canEdit ? '✅ Sí' : '❌ No'}</td>
                    <td>{role.canAdmin ? '✅ Sí (Control Total)' : '❌ No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
