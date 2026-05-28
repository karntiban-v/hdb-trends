from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import trends, search, map_data, comparison

app = FastAPI(title='HDB Insights API')

app.add_middleware(CORSMiddleware,
    allow_origins=[
        'http://localhost:3000',
        'https://hdb-trends.vercel.app'
    ],
    allow_methods=['*'],
    allow_headers=['*'])

app.include_router(trends.router,     prefix='/api/trends')
app.include_router(search.router,     prefix='/api/search')
app.include_router(map_data.router,   prefix='/api/map')
app.include_router(comparison.router, prefix='/api/comparison')

@app.get('/')
def root(): return {'message': 'HDB Insights API'}

# Stats endpoint
from sqlalchemy import text
from database import get_db
from fastapi import Depends
from sqlalchemy.orm import Session

@app.get('/api/stats')
def get_stats(db: Session = Depends(get_db)):
    result = db.execute(text('''
        SELECT COUNT(*) AS total_transactions,
               ROUND(AVG(resale_price)::NUMERIC, 0) AS overall_avg_price,
               ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP
                     (ORDER BY resale_price)::NUMERIC, 0) AS overall_median_price,
               COUNT(DISTINCT town) AS num_towns
        FROM transactions
    ''') ).fetchone()
    return dict(result._mapping)
