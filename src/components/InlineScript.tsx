/* A script that runs once, while the server's HTML is parsed. On the client
   it renders inert, which keeps React from warning about rendering a
   <script>; suppressHydrationWarning covers the differing type. */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
