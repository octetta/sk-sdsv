VERSION := $(shell cat VERSION 2>/dev/null || echo 0.9.1)
ZIP := sk-sdsv-itch.zip
PORT ?= 8080
HTTPS_PORT ?= 8443
SK3_VERSION ?= 7.4.3
SK3_REPO ?= octetta/sk3
SK3_WASM_URL ?= https://github.com/$(SK3_REPO)/releases/download/v$(SK3_VERSION)/skred-$(SK3_VERSION)-maxed-wasm.zip
SK3_DIR ?=

ITCH_FILES := \
	index.html \
	style.css \
	app.js \
	manifest.json \
	sw.js \
	icon.svg \
	icon-192.png \
	icon-512.png \
	osko-sdsv.png \
	skred_worklet_engine.js \
	skred_worklet_engine.wasm \
	skred_worklet_processor.js \
	VERSION \
	NOTICE.txt

.DEFAULT_GOAL := help

.PHONY: help itch check serve serve-https sync-wasm version clean

help:
	@echo "SK-SDSV v$(VERSION) — Makefile targets:"
	@echo "  make itch         Run checks and build $(ZIP) for itch.io"
	@echo "  make check        Verify JS syntax and required assets"
	@echo "  make serve        Serve locally over HTTP on port $(PORT)"
	@echo "  make serve-https  Serve locally over self-signed HTTPS on port $(HTTPS_PORT)"
	@echo "  make sync-wasm    Download skred_worklet_* from $(SK3_REPO) v$(SK3_VERSION) release (or SK3_DIR=...)"
	@echo "  make version      Print current VERSION"
	@echo "  make clean        Remove $(ZIP)"

version:
	@echo $(VERSION)

check:
	@node --check app.js
	@node --check sw.js
	@for f in $(ITCH_FILES); do test -f "$$f" || { echo "Missing $$f"; exit 1; }; done
	@echo "All checks passed for SK-SDSV v$(VERSION)."

itch: check
	@rm -f $(ZIP)
	@zip -q $(ZIP) $(ITCH_FILES)
	@ls -lh $(ZIP)

serve:
	@python3 -m http.server $(PORT)

serve-https:
	@python3 -c "import http.server, ssl, subprocess, os; \
	os.path.exists('/tmp/sksdsv.pem') or subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-keyout','/tmp/sksdsv.key','-out','/tmp/sksdsv.pem','-days','7','-nodes','-subj','/CN=localhost'], check=True); \
	srv = http.server.ThreadingHTTPServer(('0.0.0.0', $(HTTPS_PORT)), http.server.SimpleHTTPRequestHandler); \
	ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); \
	ctx.load_cert_chain('/tmp/sksdsv.pem', '/tmp/sksdsv.key'); \
	srv.socket = ctx.wrap_socket(srv.socket, server_side=True); \
	print('Serving HTTPS on https://0.0.0.0:$(HTTPS_PORT)'); \
	srv.serve_forever()"

sync-wasm:
	@if [ -n "$(SK3_DIR)" ]; then \
		test -f "$(SK3_DIR)/build_wasm/skred_worklet_engine.wasm" || { echo "Missing $(SK3_DIR)/build_wasm/skred_worklet_engine.wasm"; exit 1; }; \
		cp "$(SK3_DIR)/build_wasm/skred_worklet_engine.js" "$(SK3_DIR)/build_wasm/skred_worklet_engine.wasm" "$(SK3_DIR)/build_wasm/skred_worklet_processor.js" .; \
		echo "Synced skred_worklet_* from $(SK3_DIR)/build_wasm"; \
	else \
		tmpzip="/tmp/sk3-wasm-$(SK3_VERSION).zip"; \
		echo "Downloading $(SK3_WASM_URL)..."; \
		curl -fsSL "$(SK3_WASM_URL)" -o "$$tmpzip"; \
		unzip -oqj "$$tmpzip" "*skred_worklet_engine.js" "*skred_worklet_engine.wasm" "*skred_worklet_processor.js" -d .; \
		rm -f "$$tmpzip"; \
		echo "Synced skred_worklet_* from $(SK3_REPO) v$(SK3_VERSION)"; \
	fi

clean:
	@rm -f $(ZIP)
