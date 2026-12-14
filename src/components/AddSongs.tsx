interface Props {
  onFiles: (files: File[]) => void;
}

export default function AddSongs(props: Props) {
  return (
    <label class="add-songs">
      <input
        type="file"
        accept="audio/*"
        multiple
        onChange={(event) => {
          const input = event.currentTarget;
          props.onFiles([...(input.files ?? [])]);
          input.value = '';
        }}
      />
      <span class="add-slot">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5V19M5 12H19" />
        </svg>
      </span>
      <span class="shelf-title">Add your own songs</span>
      <span class="shelf-details">They stay on your device</span>
    </label>
  );
}
