const EARTH_RADIANT = 6371000;

const toRadians = (degree)=>{
    return  degree * Math.PI/180;
}

export const haversineFormula = (point1,point2)=>{
    if(point1 == null || point2 ==null)
        return true;
    
    const lat1 = toRadians(point1.latitude);
    const lat2 = toRadians(point2[1]);

    const long1= toRadians(point1.longitude);
    const long2 = toRadians(point2[0]);

    const O = Math.asin(1-2*(((1-Math.cos(lat2-lat1))/2)+Math.cos(lat1)*Math.cos(lat2)*((1-Math.cos(long2-long1))/2)));

    const distance = O*EARTH_RADIANT;

    return distance > 20 ? true:false;
}