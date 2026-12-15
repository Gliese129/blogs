/** rehype-katex prints a broken formula in red and carries on; stop the build instead. */
export default function mathErrors() {
  return (_tree, file) => {
    const error = file.messages.find((m) => m.source === 'rehype-katex');
    if (error) file.fail(`${error.reason}: ${error.cause?.message}`, error.place);
  };
}
