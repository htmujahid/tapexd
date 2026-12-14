interface Props {
  label: string;
}

export default function Jack(props: Props) {
  return (
    <span class="labelled" aria-hidden="true">
      <span class="jack" />
      <span class="panel-label">{props.label}</span>
    </span>
  );
}
