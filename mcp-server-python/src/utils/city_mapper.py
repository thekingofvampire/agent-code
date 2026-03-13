"""城市名称到代码的映射工具"""

import json
import os
from typing import Optional, List, Dict


class CityMapper:
    """城市代码映射器"""
    
    def __init__(self):
        self._cities: List[Dict[str, str]] = []
        self._load_cities()
    
    def _load_cities(self):
        """加载城市数据"""
        # 获取 data/city.json 的路径
        current_dir = os.path.dirname(os.path.abspath(__file__))
        project_root = os.path.dirname(os.path.dirname(current_dir))
        city_file = os.path.join(project_root, "data", "city.json")
        
        try:
            with open(city_file, "r", encoding="utf-8") as f:
                self._cities = json.load(f)
        except Exception as e:
            print(f"Warning: Failed to load city.json: {e}")
            self._cities = []
    
    def get_code(self, city_name: str) -> Optional[str]:
        """
        根据城市名称获取城市代码
        
        支持的输入格式：
        - 完整名称：上海市、深圳市
        - 简称：上海、深圳
        - 直接输入代码：440300
        
        Args:
            city_name: 城市名称或代码
            
        Returns:
            城市代码，如果未找到返回 None
        """
        if not city_name:
            return None
        
        city_name = city_name.strip()
        
        # 如果输入的是纯数字，认为是代码，直接返回
        if city_name.isdigit():
            return city_name
        
        # 标准化输入：如果没有"市"后缀，尝试添加
        search_names = [city_name]
        if not city_name.endswith("市"):
            search_names.append(city_name + "市")
        
        # 在城市列表中查找
        for city in self._cities:
            city_full_name = city.get("name", "")
            if city_full_name in search_names:
                return city.get("code")
            
            # 也尝试匹配去掉"市"后缀的名称
            city_short_name = city_full_name.replace("市", "")
            if city_short_name in search_names or city_short_name == city_name:
                return city.get("code")
        
        return None
    
    def get_name(self, city_code: str) -> Optional[str]:
        """
        根据城市代码获取城市名称
        
        Args:
            city_code: 城市代码
            
        Returns:
            城市名称，如果未找到返回 None
        """
        for city in self._cities:
            if city.get("code") == city_code:
                return city.get("name")
        return None
    
    def search(self, keyword: str) -> List[Dict[str, str]]:
        """
        搜索城市
        
        Args:
            keyword: 搜索关键词
            
        Returns:
            匹配的城市列表
        """
        results = []
        keyword = keyword.lower()
        
        for city in self._cities:
            city_name = city.get("name", "").lower()
            if keyword in city_name:
                results.append(city)
        
        return results


# 全局单例
_city_mapper = None


def get_city_mapper() -> CityMapper:
    """获取城市映射器单例"""
    global _city_mapper
    if _city_mapper is None:
        _city_mapper = CityMapper()
    return _city_mapper
