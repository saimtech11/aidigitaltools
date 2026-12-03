type QuickFactsProps = {
  price: string;
  duration: string;
  warranty: string;
  type: string;
};

export default function QuickFacts({ price, duration, warranty, type }: QuickFactsProps) {
  return (
    <dl className="quick-facts">
      <div>
        <dt>Price</dt>
        <dd className="num">{price}</dd>
      </div>
      <div>
        <dt>Duration</dt>
        <dd>{duration}</dd>
      </div>
      <div>
        <dt>Warranty</dt>
        <dd>{warranty}</dd>
      </div>
      <div>
        <dt>Account type</dt>
        <dd>{type}</dd>
      </div>
    </dl>
  );
}
