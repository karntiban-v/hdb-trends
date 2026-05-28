from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db

router = APIRouter()

@router.get('/')
def get_trends(town: str = None, flat_type: str = None,
               year_from: int = 2010, year_to: int = 2024,
               db: Session = Depends(get_db)):
    query = '''
        SELECT DATE_TRUNC('year', month)::DATE AS year,
               ROUND(AVG(resale_price)::NUMERIC, 0) AS avg_price,
               ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP
                     (ORDER BY resale_price)::NUMERIC, 0) AS median_price,
               COUNT(*) AS num_transactions
        FROM transactions
        WHERE EXTRACT(YEAR FROM month) BETWEEN :year_from AND :year_to
          AND (:town IS NULL OR town = :town)
          AND (:flat_type IS NULL OR flat_type = :flat_type)
        GROUP BY DATE_TRUNC('year', month)
        ORDER BY year
    '''
    rows = db.execute(text(query), {
        'year_from': year_from, 'year_to': year_to,
        'town': town, 'flat_type': flat_type
    }).fetchall()
    return [dict(r._mapping) for r in rows]
