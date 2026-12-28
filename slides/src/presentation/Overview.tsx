import { CloseButton, Link, Modal, Typography } from '@jbcazaux/robe-ui'
import { slides } from '../content.ts'
import { goTo } from '../route.ts'
import { chapters } from './chapters.ts'

interface OverviewProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  currentSlide: number
}

export function Overview({ isOpen, onOpenChange, currentSlide }: OverviewProps) {
  return (
    <Modal isDismissable className="overview" isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Dialog aria-label="All slides">
        <div className="overview-header">
          <Typography elementType="h2" variant="title" size="sm" scale="ui">
            All slides
          </Typography>
          <CloseButton aria-label="Close" onPress={() => onOpenChange(false)} />
        </div>
        <div className="overview-chapters">
          {chapters.map((chapter, index) => {
            const end = chapters[index + 1]?.firstSlide ?? Infinity
            return (
              <section key={chapter.title} className={`tone-${chapter.tone}`}>
                <Typography elementType="h3" scale="ui" size="sm" textColor="inherit">
                  {chapter.title}
                </Typography>
                <ol start={chapter.firstSlide}>
                  {slides
                    .filter(({ number }) => number >= chapter.firstSlide && number < end)
                    .map((slide) => (
                      <li key={slide.number}>
                        {slide.number === currentSlide ? (
                          <Link aria-current="page">{slide.title}</Link>
                        ) : (
                          <Link
                            onPress={() => {
                              onOpenChange(false)
                              goTo({ slide: slide.number, screen: 1 })
                            }}
                          >
                            {slide.title}
                          </Link>
                        )}
                      </li>
                    ))}
                </ol>
              </section>
            )
          })}
        </div>
      </Modal.Dialog>
    </Modal>
  )
}
