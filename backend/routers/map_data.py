from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db

router = APIRouter()

@router.get('/')
def get_map_data(year: int = 2024, flat_type: str = None,
                 db: Session = Depends(get_db)):
    query = '''
        SELECT town,
               ROUND(AVG(resale_price)::NUMERIC, 0) AS avg_price,
               COUNT(*) AS num_transactions
        FROM transactions
        WHERE EXTRACT(YEAR FROM month) = :year
          AND (:flat_type IS NULL OR flat_type = :flat_type)
        GROUP BY town ORDER BY town
    '''
    rows = db.execute(text(query),
        {'year': year, 'flat_type': flat_type}).fetchall()
    return [dict(r._mapping) for r in rows]
