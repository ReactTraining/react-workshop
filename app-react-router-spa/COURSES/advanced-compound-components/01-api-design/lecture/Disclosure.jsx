import React, { useState, useId } from 'react'
import { FaAngleRight, FaAngleDown } from 'react-icons/fa'

export function Disclosure({ children, onChange, defaultIsOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultIsOpen)

  const panelId = useId() // :r0:

  function onSelect() {
    setIsOpen(!isOpen)
    if (typeof onChange === 'function') {
      onChange(!isOpen)
    }
  }

  children = React.Children.map(children, (child, index) => {
    return React.cloneElement(child, { isOpen, onSelect, panelId })
  })

  return <div data-disclosure>{children}</div>
}

export const DisclosureButton = ({ children, isOpen, panelId, onSelect, ...props }) => {
  return (
    <button
      {...props}
      onClick={onSelect}
      data-disclosure-button=""
      data-isOpen={isOpen ? 'open' : 'collapsed'}
      aria-controls={panelId}
      aria-expanded={isOpen}
    >
      {typeof children === 'function' ? children({ isOpen }) : children}
    </button>
  )
}

export const DisclosurePanel = ({ children, isOpen, panelId }) => {
  return (
    <div
      id={panelId}
      className={`disclosure-panel ${isOpen ? 'open' : 'collapsed'}`}
      hidden={!isOpen}
    >
      {children}
    </div>
  )
}
