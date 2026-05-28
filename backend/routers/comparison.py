from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List
from database import get_db

router = APIRouter()

@router.get('/')
def compare_towns(
    towns: List[str] = Query(...),
    flat_type: str = None,
    year_from: int = 2015, year_to: int = 2024,
    db: Session = Depends(get_db)):
    results = {}
    for town in towns:
        query = '''
            SELECT EXTRACT(YEAR FROM month)::INT AS year,
                   ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP
                         (ORDER BY resale_price)::NUMERIC, 0) AS median_price,
                   COUNT(*) AS num_transactions
            FROM transactions
            WHERE town = :town
              AND EXTRACT(YEAR FROM month) BETWEEN :y1 AND :y2
              AND (:flat_type IS NULL OR flat_type = :flat_type)
            GROUP BY EXTRACT(YEAR FROM month) ORDER BY year
        '''
        rows = db.execute(text(query), {
            'town': town, 'y1': year_from,
            'y2': year_to, 'flat_type': flat_type
        }).fetchall()
        results[town] = [dict(r._mapping) for r in rows]
    return results
