from flask import Flask, request, jsonify
import pandas as pd
from prophet import Prophet
import yfinance as yf

app = Flask(__name__)

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    symbol = data.get("symbol", "AAPL")
    days = data.get("days", 5)  # default 5 days ahead

    # 1. Get historical data
    df = yf.download(symbol, period="6mo", interval="1d")  # last 6 months daily
    df.reset_index(inplace=True)

    # 2. Prepare data for Prophet
    prophet_df = df[["Date", "Close"]].rename(columns={"Date": "ds", "Close": "y"})

    # 3. Train model
    model = Prophet(daily_seasonality=True)
    model.fit(prophet_df)

    # 4. Predict
    future = model.make_future_dataframe(periods=days)
    forecast = model.predict(future)

    # 5. Return predictions
    result = forecast[["ds", "yhat", "yhat_lower", "yhat_upper"]].tail(days).to_dict(orient="records")

    return jsonify(result)

if __name__ == "__main__":
    app.run(port=5000, debug=True)
