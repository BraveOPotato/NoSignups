interface SvgProps {
  name: string;
  className?: string;
}

const Svg = ({ name, className, ...restProps }: SvgProps) => {
  return (
    <svg aria-hidden="true" className={className} {...restProps}>
      <use href={`/icons-sprite.svg#${name}`} />
    </svg>
  );
};
export default Svg;
