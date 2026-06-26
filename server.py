import http.server
import socketserver
import sys

PORT = 8000

class LocalDevHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Disable caching for active development
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

Handler = LocalDevHTTPRequestHandler

print("==================================================")
print(f"Luna Esports Dev Server Running")
print(f"Local URL: http://localhost:{PORT}")
print("==================================================")
print("Press Ctrl+C to terminate.")

try:
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        httpd.serve_forever()
except KeyboardInterrupt:
    print("\nServer shutting down. Goodbye!")
    sys.exit(0)
except Exception as e:
    print(f"\nError running server: {e}")
    sys.exit(1)
