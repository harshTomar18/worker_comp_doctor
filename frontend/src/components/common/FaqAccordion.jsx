import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqAccordion({ items }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="faq-list">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="faq-item">
            <button
              type="button"
              className="faq-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
            >
              <span>{item.q}</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className={isOpen ? 'rotate-180' : ''}
              />
            </button>
            {isOpen && (
              <div
                className="faq-panel rich-content"
                dangerouslySetInnerHTML={{ __html: item.a }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
