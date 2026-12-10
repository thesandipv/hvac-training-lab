import { createFileRoute } from '@tanstack/react-router'
import { KnowledgeQuiz } from '../components/KnowledgeQuiz'

export const Route = createFileRoute('/quiz')({
  component: QuizPage,
})

function QuizPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">HVAC Knowledge Check</h1>
          <p className="page-subtitle">
            Test your understanding of thermodynamic cycles, component failures, and heat load sizing.
          </p>
        </div>
      </div>

      <KnowledgeQuiz />
    </div>
  )
}
