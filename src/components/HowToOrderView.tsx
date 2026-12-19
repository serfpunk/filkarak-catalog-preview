import { ArrowRight } from 'lucide-react';

interface HowToOrderViewProps {
  onOpenCatalog: () => void;
}

const STEPS = [
  {
    title: '01. Выберите товар в каталоге',
    description:
      'Откройте интересующую позицию, изучите описание, формат результата и пометку о стоимости.',
  },
  {
    title: '02. Перейдите на страницу товара в Tribute',
    description:
      'Нажмите кнопку «Заказать через Tribute» — Mini App откроет карточку товара в Tribute.',
  },
  {
    title: '03. Укажите пожелания в деталях заказа',
    description:
      'Если в карточке Tribute предусмотрено поле для деталей заказа, заполните его там. В самом Mini App дублировать текст не нужно.',
  },
  {
    title: '04. Проверьте сумму и оплатите в Tribute',
    description:
      'Доступные способы оплаты и итоговую сумму проверяйте непосредственно на странице Tribute перед подтверждением.',
  },
  {
    title: '05. Следуйте инструкциям Tribute',
    description:
      'Фил подготовит персональный результат после оформления заказа. Порядок выполнения и получения товара уточняйте в Tribute.',
  },
];

export function HowToOrderView({ onOpenCatalog }: HowToOrderViewProps) {
  return (
    <div className="space-y-8 pb-24 md:pb-12 max-w-3xl">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-zinc-50">
          Как оформить заказ
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
          Весь процесс оформления, оплаты и передачи деталей заказа происходит на стороне Tribute. Указанные сроки ориентировочные: из-за модерации Tribute возможны задержки.
        </p>
      </div>

      <ol className="space-y-3">
        {STEPS.map((step) => (
          <li
            key={step.title}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-5 space-y-1.5"
          >
            <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
              {step.title}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {step.description}
            </p>
          </li>
        ))}
      </ol>

      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#161A20] p-5 sm:p-6 space-y-3">
        <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
          Ограничения Mini App
        </h2>
        <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed list-disc pl-5">
          <li>Оплата не проходит внутри этого Mini App — приложение только открывает ссылку Tribute.</li>
          <li>Приложение не получает от Tribute статус оплаты или статус выполнения заказа.</li>
          <li>Готовый персональный результат не отправляется автоматически из каталога.</li>
        </ul>
      </section>

      <div>
        <button
          type="button"
          onClick={onOpenCatalog}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <span>Перейти к каталогу</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
