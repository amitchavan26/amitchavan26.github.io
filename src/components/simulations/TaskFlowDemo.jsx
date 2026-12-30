import React, { useState } from 'react'
import { IconReset } from '../Icons'
import '../../styles/Simulations.css'

const INITIAL_TASKS = [
  { id: 1, title: 'Scope MongoDB query by owner ID', status: 'To Do' },
  { id: 2, title: 'Guard Express routes with auth check', status: 'In Progress' },
  { id: 3, title: 'Render signed-in user task summary', status: 'Done' },
]

const STATUS_OPTIONS = ['To Do', 'In Progress', 'Done']

export default function TaskFlowDemo() {
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [input, setInput] = useState('')
  const [nextId, setNextId] = useState(4)

  const addTask = (e) => {
    e.preventDefault()
    const clean = input.trim()
    if (!clean) return
    setTasks((prev) => [{ id: nextId, title: clean, status: 'To Do' }, ...prev])
    setNextId((n) => n + 1)
    setInput('')
  }

  const updateStatus = (id, status) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
  }

  const toggleDone = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === 'Done' ? 'To Do' : 'Done' } : t
      )
    )
  }

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const reset = () => {
    setTasks(INITIAL_TASKS)
    setInput('')
    setNextId(4)
  }

  const doneCount = tasks.filter((t) => t.status === 'Done').length

  return (
    <div className="bp-sim bp-workspace">
      <div className="bp-sim-bar">
        <span className="bp-sim-tag mono">Simulation · FIG 03</span>
        <span className="bp-sim-caption mono">Local React demo · Original: Node.js, Express, MongoDB &amp; Vanilla JS</span>
      </div>

      <div className="ws-sheet">
        <div className="ws-head">
          <span className="mono ws-title">PERSONAL TASK BOARD</span>
          <span className="mono ws-count">{tasks.length} total · {doneCount} done</span>
        </div>

        <form className="ws-form" onSubmit={addTask}>
          <label htmlFor="ws-task-input" className="sr-only">Add a sample task</label>
          <input
            id="ws-task-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write a sample task…"
            maxLength={64}
          />
          <button type="submit" className="bp-btn bp-btn-primary bp-btn-sm" disabled={!input.trim()}>
            Add task
          </button>
        </form>

        <ul className="ws-list">
          {tasks.length === 0 ? (
            <li className="ws-empty mono">No tasks left. Add one above or reset the demo.</li>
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
        <span className="bp-sim-status mono">Owner-scoped task isolation demo (in-browser state)</span>
        <div className="bp-sim-controls">
          <button type="button" className="bp-btn bp-btn-sm" onClick={reset}>
            <IconReset size={13} />
            <span>Reset demo</span>
          </button>
        </div>
      </div>
    </div>
  )
}
