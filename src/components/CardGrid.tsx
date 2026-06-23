import React from 'react'
import { useNavigate } from 'react-router-dom'
import { CardItem } from '../constants/cardData'

interface CardGridProps {
  cards: CardItem[]
  isClickable?: boolean
  className?: string
}

export default function CardGrid({ cards, isClickable = true, className = '' }: CardGridProps) {
  const navigate = useNavigate()

  const handleCardClick = (path: string) => {
    if (isClickable) {
      navigate(path)
    }
  }

  return (
    <div className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {cards.map((card) => (
        <div
          key={card.id}
          onClick={() => handleCardClick(card.path)}
          className={`rounded-lg border border-slate-800 bg-[#0a0f1d] p-6 transition ${
            isClickable
              ? 'cursor-pointer hover:border-slate-700 hover:shadow-lg hover:shadow-cyan-500/10'
              : ''
          }`}
        >
          <h3 className="text-lg font-semibold text-white">{card.title}</h3>
          <p className="mt-2 text-sm text-slate-400">{card.description}</p>
        </div>
      ))}
    </div>
  )
}
