import os

from flask import Flask, jsonify, render_template

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html", page="builder")


@app.route("/portfolio")
def portfolio():
    return render_template("portfolio.html", page="portfolio")


@app.route("/health")
def health():
    return jsonify(status="ok", service="resume-builder"), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=True)
