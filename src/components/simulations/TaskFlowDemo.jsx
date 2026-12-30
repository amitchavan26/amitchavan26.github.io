import React, { useState } from 'react'
import { IconReset } from '../Icons'
import '../../styles/Simulations.css'

const INITIAL_BY_USER = {
  A: [
    { id: 1, title: 'Scope MongoDB query by owner ID', status: 'To Do', prevStatus: 'To Do' },
    { id: 2, title: 'Guard Express routes with auth check', status: 'In Progress', prevStatus: 'In Progress' },
    { id: 3, title: 'Render signed-in user summary', status: 'Done', prevStatus: 'To Do' },
  ],
  B: [
    { id: 101, title: 'Prepare database indexing notes', status: 'To Do', prevStatus: 'To Do' },
  ],
}

const STATUS_OPTIONS = ['To Do', 'In Progress', 'Done']

export default function TaskFlowDemo() {
  const [activeUser, setActiveUser] = useState('A')
  const [boards, setBoards] = useState(INITIAL_BY_USER)
  const [input, setInput] = useState('')
  const [nextId, setNextId] = useState(200)

  const tasks = boards[activeUser]

  const addTask = (e) => {
    e.preventDefault()
    const clean = input.trim()
    if (!clean) return
    setBoards((prev) => ({
      ...prev,
      [activeUser]: [{ id: nextId, title: clean, status: 'To Do', prevStatus: 'To Do' }, ...prev[activeUser]],
    }))
    setNextId((n) => n + 1)
    setInput('')
  }

  const updateStatus = (id, status) => {
    setBoards((prev) => ({
      ...prev,
      [activeUser]: prev[activeUser].map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              prevStatus: status === 'Done' ? (t.status === 'Done' ? t.prevStatus : t.status) : status,
            }
          : t
      ),
    }))
  }

  const toggleDone = (id) => {
    setBoards((prev) => ({
      ...prev,
      [activeUser]: prev[activeUser].map((t) => {
        if (t.id !== id) return t
        if (t.status === 'Done') {
          return { ...t, status: t.prevStatus || 'To Do' }
        }
        return { ...t, prevStatus: t.status, status: 'Done' }
      }),
    }))
  }

  const deleteTask = (id) => {
    setBoards((prev) => ({
      ...prev,
      [activeUser]: prev[activeUser].filter((t) => t.id !== id),
    }))
  }

  const resetCurrentBoard = () => {
    setBoards((prev) => ({
      ...prev,
      [activeUser]: INITIAL_BY_USER[activeUser],
    }))
    setInput('')
  }

  const doneCount = tasks.filter((t) => t.status === 'Done').length

  return (
    <div className="bp-sim bp-workspace">
      <div className="bp-sim-bar">
        <span className="bp-sim-tag mono">Local Simulation · FIG 03</span>
        <div className="sim-mode-toggle" role="tablist" aria-label="Switch simulated user">
          {['A', 'B'].map((u) => (
            <button
              key={u}
              type="button"
              role="tab"
              aria-selected={activeUser === u}
              className={`sim-mode-btn mono${activeUser === u ? ' is-active' : ''}`}
              onClick={() => {
                setActiveUser(u)
                setInput('')
              }}
            >
              User {u}
            </button>
          ))}
        </div>
      </div>

      <div className="ws-sheet">
        <div className="ws-head">
          <span className="mono ws-title">OWNER: USER {activeUser} · SCOPED VIEW</span>
          <span className="mono ws-count">{tasks.length} total · {doneCount} done</span>
        </div>

        <form className="ws-form" onSubmit={addTask}>
          <label htmlFor="ws-task-input" className="sr-only">Add a sample task for User {activeUser}</label>
          <input
            id="ws-task-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Add a task for User ${activeUser}…`}
            maxLength={80}
          />
          <button type="submit" className="bp-btn bp-btn-primary bp-btn-sm" disabled={!input.trim()}>
            Add task
          </button>
        </form>

        <ul className="ws-list">
          {tasks.length === 0 ? (
            <li className="ws-empty mono">No tasks for User {activeUser}. Add one above or reset.</li>
          ) : (
            tasks.map((task) => (
              <li key={task.id} className={`ws-row${task.status === 'Done' ? ' is-done' : ''}`}>
                <label className="ws-check">
                  <input
                    type="checkbox"
                    checked={task.status === 'Done'}
                    onChange={() => toggleDone(task.id)}
                    aria-label={`Mark "${task.title}" as ${task.status === 'Done' ? 'incomplete' : 'done'}`}
                  />
                  <span className="ws-task-text">{task.title}</span>
                </label>

                <div className="ws-actions">
                  <select
                    value={task.status}
                    onChange={(e) => updateStatus(task.id, e.target.value)}
                    aria-label={`Status for "${task.title}"`}
                    className="ws-select mono"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="ws-del"
                    onClick={() => deleteTask(task.id)}
                    aria-label={`Delete "${task.title}"`}
                    title="Delete task"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="bp-sim-footer">
        <span className="bp-sim-status mono">
          Local UI demo — real Node.js + Express + MongoDB app filters queries by authenticated owner.
        </span>
        <div className="bp-sim-controls">
          <button type="button" className="bp-btn bp-btn-sm" onClick={resetCurrentBoard}>
            <IconReset size={13} />
            <span>Reset User {activeUser}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
